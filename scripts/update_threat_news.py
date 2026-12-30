#!/usr/bin/env python3
"""Build the CWO open-source cyber threat news feed from public RSS/Atom sources."""
import json
import re
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "data" / "threat-news.json"
NOW = datetime.now(timezone.utc)
HEADERS = {"User-Agent": "CWO-Threat-Intelligence/1.0 (+https://cyber-world-organization.pages.dev/)"}

GOOGLE_QUERIES = [
    "India cyber attack bank cyber fraud",
    "ransomware cyberattack data breach investigation",
    "cybersecurity vulnerability exploit incident",
]
FEEDS = [
    ("BleepingComputer", "https://www.bleepingcomputer.com/feed/"),
    ("The Hacker News", "https://feeds.feedburner.com/TheHackersNews"),
    ("SecurityWeek", "https://feeds.feedburner.com/securityweek"),
    ("Google News · India & banking", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[0]) + "&hl=en-IN&gl=IN&ceid=IN:en"),
    ("Google News · incidents", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[1]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · vulnerabilities", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[2]) + "&hl=en&gl=US&ceid=US:en"),
]
TERMS = re.compile(r"cyber|hack|breach|ransom|phish|fraud|malware|spyware|vulnerab|exploit|attack|bank|banking|scam|data leak|data theft|security flaw|incident|investigat|digital forensics|CERT-In|CERT IN|CISA|credential|botnet|ddos|extortion|identity theft|upi|payment|financial crime|zero.day|patch", re.I)
INDIA = re.compile(r"india|indian|upi|rbi|reserve bank|bank of india|hdfc|icici|sbi|axis bank|paytm|phonepe|aadhaar|CERT-In|NPCI|financial fraud", re.I)
FRAUD = re.compile(r"fraud|scam|phish|upi|payment|bank|banking|identity theft|credential|financial crime|social engineering|smishing|vishing", re.I)
RANSOM = re.compile(r"ransomware|ransom|extortion|locker|double extortion", re.I)
VULN = re.compile(r"vulnerab|CVE-\d{4}-\d+|exploit|zero.day|patch|security flaw|privilege escalation", re.I)
INVEST = re.compile(r"investigat|police|arrest|forensic|law enforcement|prosecut|charges|cybercrime unit|operation", re.I)
def local_name(tag):
    return tag.rsplit("}", 1)[-1].lower()
def text_of(node, names):
    for child in list(node):
        if local_name(child.tag) in names and child.text:
            return unescape(child.text.strip())
    return ""
def clean_html(value):
    value = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", value or "", flags=re.I|re.S)
    value = re.sub(r"<[^>]+>", " ", value)
    return re.sub(r"\s+", " ", unescape(value)).strip()
def parse_date(value):
    if not value:
        return None
    try:
        dt = parsedate_to_datetime(value)
        if dt.tzinfo is None: dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except Exception:
        pass
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(timezone.utc)
    except Exception:
        return None
def categorize(title, summary):
    blob = title + " " + summary
    cats = []
    if INDIA.search(blob): cats.append("India & banking")
    if FRAUD.search(blob): cats.append("Cyber fraud")
    if RANSOM.search(blob): cats.append("Ransomware")
    if VULN.search(blob): cats.append("Vulnerabilities")
    if INVEST.search(blob): cats.append("Investigations")
    if not cats: cats.append("Cybersecurity")
    return cats[:3]
def fetch(url):
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=18) as response:
        return response.read()
def extract_items(xml_bytes, fallback_source):
    root = ET.fromstring(xml_bytes)
    found = []
    for node in root.iter():
        if local_name(node.tag) not in ("item", "entry"):
            continue
        title = text_of(node, {"title"})
        link = text_of(node, {"link"})
        if not link:
            for child in list(node):
                if local_name(child.tag) == "link" and child.attrib.get("href"):
                    link = child.attrib["href"]
                    break
        summary = text_of(node, {"description", "summary", "content", "encoded"})
        published_raw = text_of(node, {"pubdate", "published", "updated", "date"})
        published = parse_date(published_raw)
        if not title or not link:
            continue
        parsed_link = urllib.parse.urlsplit(link)
        if (
            parsed_link.scheme.lower() != "https"
            or not parsed_link.hostname
            or parsed_link.username
            or parsed_link.password
        ):
            continue
        summary = clean_html(summary)[:420]
        if not TERMS.search(title + " " + summary):
            continue
        if published and published > NOW + timedelta(hours=12):
            continue
        # Keep recent reporting; if a publisher omits its date, keep it but do not invent one.
        if published and published < NOW - timedelta(days=14):
            continue
        source = fallback_source
        if "news.google.com" in link:
            source = fallback_source
        feed_date = published.isoformat().replace("+00:00", "Z") if published else None
        found.append({
            "title": title[:260],
            "url": link,
            "source": source,
            "summary": summary,
            "published": None,
            "feedDate": feed_date,
            "dateConfidence": "feed",
            "categories": categorize(title, summary),
        })
    return found
def article_publication_date(url):
    """Read publisher metadata; RSS update timestamps can differ from first publication."""
    try:
        request = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(request, timeout=8) as response:
            page = response.read(450_000).decode("utf-8", errors="replace")
        patterns = [
            r'<meta[^>]+(?:property|name)=["\']article:published_time["\'][^>]+content=["\']([^"\']+)["\']',
            r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+(?:property|name)=["\']article:published_time["\']',
            r'<meta[^>]+(?:name|property)=["\']datePublished["\'][^>]+content=["\']([^"\']+)["\']',
            r'"datePublished"\s*:\s*"([^"]+)"',
            r'<time[^>]+datetime=["\']([^"\']+)["\'][^>]*itemprop=["\']datePublished["\']',
            r'<time[^>]+itemprop=["\']datePublished["\'][^>]*datetime=["\']([^"\']+)["\']',
        ]
        for pattern in patterns:
            match = re.search(pattern, page, re.I)
            if match:
                parsed = parse_date(match.group(1))
                if parsed and parsed <= NOW + timedelta(hours=12) and parsed >= NOW - timedelta(days=3650):
                    return parsed
        return None
    except Exception:
        return None

def main():
    all_items, source_health = [], []
    for source, url in FEEDS:
        try:
            items = extract_items(fetch(url), source)
            all_items.extend(items)
            source_health.append({"name": source, "status": "ok", "items": len(items)})
            print(f"[ok] {source}: {len(items)} relevant stories")
        except Exception as exc:
            source_health.append({"name": source, "status": "unavailable", "items": 0})
            print(f"[warn] {source}: {type(exc).__name__}: {exc}")
    deduped = {}
    for item in all_items:
        key = re.sub(r"[^a-z0-9]+", "", item["title"].lower())[:150]
        if key not in deduped:
            deduped[key] = item
        else:
            old = deduped[key]
            old_date = old.get("published") or old.get("feedDate") or ""
            new_date = item.get("published") or item.get("feedDate") or ""
            if new_date > old_date:
                deduped[key] = item
    stories = list(deduped.values())
    stories.sort(key=lambda item: item.get("feedDate") or "", reverse=True)
    stories = stories[:60]
    # Verify first-publication metadata for the newest 40 stories.
    for item in stories[:40]:
        published = article_publication_date(item["url"])
        if published:
            item["published"] = published.isoformat().replace("+00:00", "Z")
            item["dateConfidence"] = "article"
    stories.sort(key=lambda item: (item.get("published") or item.get("feedDate") or ""), reverse=True)
    payload = {
        "generatedAt": NOW.isoformat().replace("+00:00", "Z"),
        "nextScheduledUpdate": (NOW.replace(minute=0, second=0, microsecond=0) + timedelta(hours=6 - NOW.hour % 6)).isoformat().replace("+00:00", "Z"),
        "updateFrequency": "hourly feed refresh; browser checks every 60 seconds",
        "sourcesChecked": source_health,
        "stories": stories,
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Saved {len(stories)} unique stories to {OUTPUT}")
    if not stories:
        raise SystemExit("No stories fetched from any source; refusing to publish an empty feed.")
if __name__ == "__main__":
    main()
