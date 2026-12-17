"""RouterKit CHR dry-run, Python 3.10+. No host network or persistent VM changes."""
import argparse, hashlib, json, re, secrets, shutil, subprocess, tempfile, threading, time, zipfile
from queue import Queue, Empty
from pathlib import Path

class Lab:
    def __init__(self, cmd, image, ports, isolated_fds=()):
        self.buf=Queue()
        args=[cmd,'-nodefaults','-cpu','max','-accel','tcg','-m','384','-display','none','-serial','stdio','-monitor','none','-drive','file='+str(image.resolve()).replace(',',',,')+',format=raw,if=ide,snapshot=on','-boot','c']
        for i in range(1,ports+1):
            link=f'socket,id=n{i},fd={isolated_fds[i-1]}' if i<=len(isolated_fds) else f'hubport,id=n{i},hubid={i}'
            args+=['-netdev',link,'-device',f'virtio-net-pci,netdev=n{i},romfile=']
        self.p=subprocess.Popen(args,pass_fds=isolated_fds,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,bufsize=0)
        def reader():
            while True:
                part=self.p.stdout.read(4096)
                self.buf.put(part)
                if not part:break
        threading.Thread(target=reader,daemon=True).start()
    def close(self):
        self.p.terminate()
        try:self.p.wait(timeout=5)
        except subprocess.TimeoutExpired:self.p.kill()
    def send(self,s):
        self.p.stdin.write((s+'\r').encode())
        self.p.stdin.flush()
    def expect(self,pattern,timeout=75):
        end=time.monotonic()+timeout
        data=b''
        while time.monotonic()<end:
            try:part=self.buf.get(timeout=1)
            except Empty:continue
            if not part:raise RuntimeError('QEMU exited. Check the CHR image, BIOS and QEMU installation.')
            data+=part
            if re.search(pattern,data[-500:]):return data.decode(errors='replace').replace('\r','')
        raise TimeoutError('Timed out waiting for CHR console at '+str(pattern))
    def login(self,password):
        self.expect(b'Login: ',180)
        self.send('admin+ct')
        self.expect(b'Password: ')
        self.send('')
        out=self.expect(b'license.*Y/n|new password>|\\] > ',90)
        if 'Y/n' in out:
            self.p.stdin.write(b'n')
            out=self.expect(b'new password>|\\] > ')
        if 'new password>' in out:
            self.send(password)
            self.expect(b'repeat new password>')
            self.send(password)
            self.expect(b'\\] > ')
    def command(self,c,timeout=60):
        self.send(c)
        return self.expect(rb'\[admin@[^\]\r\n]+\] > $',timeout)
    def upload(self,data):
        # Encode all bytes so content is literal text even for embedded script characters.
        self.command(':global rkSource ""')
        for pos in range(0,len(data),240):
            chunk=''.join('\\%02X'%b for b in data[pos:pos+240])
            self.command(':set rkSource ($rkSource . "'+chunk+'")')
        self.command('/file add name=rklab.rsc contents=$rkSource')
        actual=self.command(':put [/file get [find name="rklab.rsc"] size]')
        if str(len(data)) not in actual.split():raise RuntimeError('CHR file size mismatch. Reduce the script length.')
    def check(self):
        log=self.command('/import file-name=rklab.rsc verbose=yes dry-run',120)
        ok=bool(re.search(r'(?m)^No syntax errors found in the import file[.]*\s*$',log)) and 'Script Error' not in log
        errors=[int(n) for n in re.findall(r'(?:line |#line )(\d+)',log)]
        return ok,errors[-1] if errors and not ok else None,log
def main():
    parser=argparse.ArgumentParser(description='Check a RouterKit lab JSON in disposable CHR. Requires a clean MikroTik CHR raw disk or zip.')
    parser.add_argument('project',type=Path)
    parser.add_argument('image',type=Path)
    parser.add_argument('--qemu',default='qemu-system-x86_64')
    args=parser.parse_args()
    project=json.loads(args.project.read_text(encoding='utf8'))
    if project.get('format')!='routerkit-chr-3':raise ValueError('Expected RouterKit CHR lab JSON.')
    ports=int(project['ports']);data=project['rsc'].encode('utf8')
    if not (1<=ports<=16 and 0<len(data)<=58000):raise ValueError('Expected 1–16 ports, script up to 58 KB.')
    with tempfile.TemporaryDirectory() as tmp:
        image=args.image
        if zipfile.is_zipfile(image):
            with zipfile.ZipFile(image) as archive:
                disks=[d for d in archive.infolist() if d.filename.endswith('.img') and d.file_size<2**30]
                if len(disks)!=1:raise ValueError('Expected a single CHR raw disk in ZIP.')
                image=Path(tmp)/'chr.img'
                with archive.open(disks[0]) as src,image.open('wb') as dst:shutil.copyfileobj(src,dst)
        print('Starting isolated CHR...',flush=True)
        lab=Lab(args.qemu,image,ports)
        try:
            lab.login(secrets.token_hex(12))
            version=lab.command(':put [/system resource get version]')
            print('Checking RouterOS syntax...',flush=True)
            lab.upload(data)
            ok,line,_=lab.check()
            v=re.search(r'\d+\.\d+(?:\.\d+)?',version)
            report={'format':'routerkit-report-3','sha256':hashlib.sha256(data).hexdigest(),'version':v.group() if v else 'unknown','syntax':ok,'line':line}
            target=args.project.with_suffix('.report.json')
            target.write_text(json.dumps(report,indent=2),encoding='utf8')
            print('PASS' if ok else 'CHECK line '+str(line),target)
            if not ok:raise SystemExit(1)
        finally:lab.close()
if __name__=='__main__':main()
