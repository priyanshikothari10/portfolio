"""Console handler for the manually configured S3 upload notification."""
import json


def lambda_handler(event, context):
    for record in event.get("Records", []):
        obj = record["s3"]["object"]
        if obj["key"] == "index.html":
            print(json.dumps({
                "event": "portfolio_index_uploaded",
                "time": record["eventTime"],
                "file": obj["key"],
                "bytes": obj["size"],
                "etag": obj["eTag"]
            }))
