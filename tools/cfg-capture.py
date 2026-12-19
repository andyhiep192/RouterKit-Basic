#!/usr/bin/env python3
"""Human-operated native DrayTek CFG download collector for isolated LAN labs.

Does not log in, apply CLI, restore, reboot or generate the configuration.
Playwright captures a user-initiated official Backup download from the chosen
router origin; no credentials, cookies, filenames, or raw CFG are logged.
Use a folder outside the repo and never use production equipment.
"""
import argparse
import hashlib
import ipaddress
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit

MODELS = ("2915", "2926", "2928be", "2136ax", "2927", "2927F", "2927ac", "2865", "3910")
CASES = ("baseA", "baseB", "change", "revert", "wan", "lan", "vlan", "firewall", "nat", "vpn", "qos")
MAX_FILE = 32 * 1024 * 1024
PRIVATE = tuple(ipaddress.ip_network(n) for n in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"))

def origin(url):
    if url.startswith("blob:"):
        url = url[5:]
    p = urlsplit(url)
    if p.scheme not in ("http", "https") or not p.hostname or p.username or p.password:
        raise ValueError("Only an HTTP(S) router origin is allowed.")
    return (p.scheme, p.hostname, p.port or (443 if p.scheme == "https" else 80))

def router_origin(url, allow_http=False):
    p = urlsplit(url)
    if p.path not in ("", "/") or p.query or p.fragment:
        raise ValueError("Enter the router LAN origin only, without path, query or fragment.")
    target = origin(url)
    try:
        host = ipaddress.IPv4Address(target[1])
    except ipaddress.AddressValueError as e:
        raise ValueError("Enter the router's private IPv4 LAN address, not a hostname.") from e
    if not any(host in n for n in PRIVATE):
        raise ValueError("Public/WAN destinations are not supported. Connect to an isolated LAN.")
    if target[0] != "https" and not allow_http:
        raise ValueError("Use HTTPS with a trusted router certificate; HTTP requires --allow-http-lab on an isolated wired LAN.")
    return target

def firmware_name(value):
    if not re.fullmatch(r"[A-Za-z0-9 ._()+-]{1,64}", value) or not value.strip():
        raise ValueError("Use the exact firmware version/build, max 64 characters, no login/serial.")
    return re.sub(r"[^A-Za-z0-9._-]+", "_", value.strip()).strip(".") or "firmware"

def destination(folder, model, firmware, case):
    if model not in MODELS or case not in CASES:
        raise ValueError("Unknown model/case.")
    root = Path(__file__).resolve().parent.parent
    output = Path(folder).expanduser().resolve()
    if output == root or root in output.parents:
        raise ValueError("Choose a private directory outside the RouterKit repository.")
    if output.exists() and not output.is_dir():
        raise ValueError("Output must be a directory.")
    target = output / ("Vigor" + model + "-" + firmware_name(firmware) + "-" + case + ".cfg")
    if target.exists() or target.is_symlink():
        raise ValueError("The case already exists. Move it safely; files are never overwritten.")
    return target

def write_native(source, target):
    size = source.stat().st_size
    if not 0 < size <= MAX_FILE:
        raise ValueError("Empty or oversized native backup.")
    # Copy without changing a byte. The exclusive open prevents overwrites.
    target.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    sha = hashlib.sha256()
    total = 0
    created = False
    try:
        with source.open("rb") as inp, target.open("xb") as out:
            created = True
            if sys.platform != "win32":
                target.chmod(0o600)
            while chunk := inp.read(65536):
                total += len(chunk)
                if total > MAX_FILE:
                    raise ValueError("Backup exceeds 32 MiB.")
                sha.update(chunk)
                out.write(chunk)
            if total != size:
                raise ValueError("Download length changed.")
    except BaseException:
        if created:
            target.unlink(missing_ok=True)
        raise
    return {"size": total, "sha256": sha.hexdigest()}

def capture(args):
    if not args.lab_only:
        raise ValueError("Explicitly pass --lab-only for a non-production, authorized router.")
    expected = router_origin(args.router, args.allow_http_lab)
    target = destination(args.output, args.model, args.firmware, args.case)
    try:
        from playwright.sync_api import sync_playwright
    except ImportError as e:
        raise ValueError("Install Playwright locally: python -m pip install playwright; python -m playwright install chromium") from e
    print("A new temporary browser opens. No credentials are stored by the collector.")
    print("Sign in manually, verify model/firmware, then open System Maintenance > Configuration Backup / Backup & Restore (DrayOS 5).")
    print("After navigating there, press Enter in this console; then click the router's native Backup button.")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=False)
        try:
            context = browser.new_context(accept_downloads=True)
            page = context.new_page()
            page.goto(args.router, wait_until="domcontentloaded", timeout=30000)
            input("Press Enter when the correct laboratory router Backup page is ready: ")
            if origin(page.url) != expected:
                raise ValueError("Browser is not on the selected router origin.")
            with page.expect_download(timeout=300000) as pending:
                print("Click Backup on the router now. Waiting for one native download (5 minutes).")
            download = pending.value
            if origin(download.url) != expected or origin(page.url) != expected:
                download.cancel()
                raise ValueError("Download origin did not match the laboratory router.")
            if not re.fullmatch(r"[^/\\\x00-\x1f]+\.cfg", download.suggested_filename, re.IGNORECASE):
                download.cancel()
                raise ValueError("Router did not return a .cfg filename. No file saved.")
            if download.failure():
                raise ValueError("Download did not complete.")
            result = write_native(Path(download.path()), target)
            download.delete()
        finally:
            browser.close()
    # Does not prove file format or actual firmware. Never include the router IP.
    print(json.dumps({"model": args.model, "firmware": args.firmware, "case": args.case,
                      "source": "operator-confirmed native router download", **result,
                      "certification": "not-tested"}, indent=2))
    print("Saved in your selected private folder. Verify restore separately on the lab router.")

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--router", required=True, help="Private LAN origin (https://192.168.x.x)")
    p.add_argument("--model", choices=MODELS, required=True)
    p.add_argument("--firmware", required=True, help="Exact firmware/build from router status")
    p.add_argument("--case", choices=CASES, required=True)
    p.add_argument("--output", required=True, help="Private output directory outside the repo")
    p.add_argument("--lab-only", action="store_true", help="Confirm isolated, non-production, authorized lab")
    p.add_argument("--allow-http-lab", action="store_true", help="Permit HTTP only in isolated wired lab")
    args = p.parse_args()
    try:
        capture(args)
    except (ValueError, OSError, EOFError) as e:
        p.exit(2, "Stopped: " + str(e) + "\n")
    except KeyboardInterrupt:
        p.exit(130, "Stopped by operator.\n")
    except Exception:
        # Browser exceptions may contain device IP/URLs. Do not print them.
        p.exit(1, "Stopped: browser or download failed. Verify HTTPS, model, origin, and backup page locally.\n")

if __name__ == "__main__":
    main()
