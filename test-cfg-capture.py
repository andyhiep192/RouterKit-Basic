import importlib.util
import hashlib
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("cfg_capture", Path(__file__).parent / "tools" / "cfg-capture.py")
c = importlib.util.module_from_spec(spec)
spec.loader.exec_module(c)

class CaptureTests(unittest.TestCase):
    def test_origin(self):
        self.assertEqual(c.router_origin("https://192.168.1.1"), ("https", "192.168.1.1", 443))
        self.assertEqual(c.router_origin("http://10.1.2.3:8080", True), ("http", "10.1.2.3", 8080))
        self.assertEqual(c.origin("blob:https://192.168.1.1/abc"), c.router_origin("https://192.168.1.1"))
        for url in ("https://8.8.8.8", "https://router.local", "https://127.0.0.1",
                    "https://user:pass@192.168.1.1", "http://192.168.1.1",
                    "https://192.168.1.1/login", "https://192.168.1.1/?a=b"):
            with self.subTest(url=url), self.assertRaises(ValueError):
                c.router_origin(url)

    def test_destination(self):
        with tempfile.TemporaryDirectory() as td:
            for model in c.MODELS:
                out = c.destination(td, model, "4.4.5 (test)", "baseA")
                self.assertEqual(out.suffix, ".cfg")
                self.assertIn(model, out.name)
            with self.assertRaises(ValueError):
                c.destination(td, "2927", "../test", "baseA")
            with self.assertRaises(ValueError):
                c.destination(Path(__file__).parent, "2927", "4.4.5", "baseA")

    def test_copy(self):
        with tempfile.TemporaryDirectory() as td:
            src = Path(td) / "native.tmp"
            data = bytes(range(128))
            src.write_bytes(data)
            dst = c.destination(td, "2927", "4.4.5", "baseA")
            self.assertEqual(c.write_native(src, dst), {"size": len(data), "sha256": hashlib.sha256(data).hexdigest()})
            self.assertEqual(dst.read_bytes(), data)
            with self.assertRaises(FileExistsError):
                c.write_native(src, dst)
            self.assertEqual(dst.read_bytes(), data)
            empty = Path(td) / "empty.tmp"
            empty.touch()
            with self.assertRaises(ValueError):
                c.write_native(empty, Path(td) / "bad.cfg")

if __name__ == "__main__":
    unittest.main()
