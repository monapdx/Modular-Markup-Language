import json
import subprocess
import sys
from datetime import datetime, timezone
from email.utils import format_datetime
from pathlib import Path
from xml.etree import ElementTree as ET

REPO = "https://github.com/monapdx/Modular-Markup-Language"
FEED = "https://raw.githubusercontent.com/monapdx/Modular-Markup-Language/main/feed.xml"
ATOM = "http://www.w3.org/2005/Atom"
FEED_COMMITS = {"Add MML project RSS feed", "Refresh MML project RSS feed"}


def recent_commits():
    log = subprocess.check_output(
        ["git", "log", "--no-merges", "-z", "--format=%H%x00%aI%x00%s"],
        encoding="utf-8",
    )
    fields = iter(log.rstrip("\x00").split("\x00"))
    return zip(fields, fields, fields)


ET.register_namespace("atom", ATOM)
rss = ET.Element("rss", version="2.0")
channel = ET.SubElement(rss, "channel")
ET.SubElement(channel, "title").text = "Modular Markup Language (MML)"
ET.SubElement(channel, "link").text = REPO
ET.SubElement(channel, "description").text = "Recent changes to the MML specification, documentation, and tooling."
ET.SubElement(channel, "language").text = "en"
ET.SubElement(channel, f"{{{ATOM}}}link", href=FEED, rel="self", type="application/rss+xml")

commits = json.load(sys.stdin) if "--seed" in sys.argv else recent_commits()
for sha, date, title in [(sha, date, title) for sha, date, title in commits if title not in FEED_COMMITS][:25]:
    url = f"{REPO}/commit/{sha}"
    item = ET.SubElement(channel, "item")
    ET.SubElement(item, "title").text = title
    ET.SubElement(item, "link").text = url
    ET.SubElement(item, "guid", isPermaLink="true").text = url
    ET.SubElement(item, "pubDate").text = format_datetime(
        datetime.fromisoformat(date.replace("Z", "+00:00")).astimezone(timezone.utc),
        usegmt=True,
    )

ET.indent(rss, space="  ")
Path("feed.xml").write_bytes(ET.tostring(rss, encoding="utf-8", xml_declaration=True) + b"\n")
