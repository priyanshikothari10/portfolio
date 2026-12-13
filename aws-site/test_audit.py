import io
import json
import unittest
from contextlib import redirect_stdout
from audit import handler


class AuditTests(unittest.TestCase):
    def capture(self, event):
        stream = io.StringIO()
        with redirect_stdout(stream):
            handler(event, None)
        return stream.getvalue()

    def test_only_root_index_logged(self):
        def record(key):
            return {"eventTime": "example", "s3": {"object": {
                "key": key, "size": 820, "eTag": "abc", "sequencer": "123"}}}
        event = {"Records": [record(k) for k in ("Resume.pdf", "old/index.html", "index.html")]}
        self.assertEqual(json.loads(self.capture(event)), {
            "event": "portfolio_index_uploaded", "time": "example",
            "bytes": 820, "etag": "abc", "sequence": "123"})

    def test_s3_configuration_probe(self):
        self.assertEqual(self.capture({"Event": "s3:TestEvent"}), "")
