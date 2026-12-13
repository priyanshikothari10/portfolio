"""Record upload metadata only. No S3 read/write permission required."""
import json


def handler(event, context):
    for record in event.get("Records", []):
        obj = record["s3"]["object"]
        if obj["key"] == "index.html":
            print(json.dumps({"event": "portfolio_index_uploaded",
                              "time": record["eventTime"], "etag": obj["eTag"],
                              "bytes": obj["size"], "sequence": obj["sequencer"]}))
