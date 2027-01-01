#!/usr/bin/env python3
"""Build the CWO open-source cyber threat news feed from public RSS/Atom sources."""
import json
from concurrent.futures import ThreadPoolExecutor, as_completed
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
    "India cyber attack bank cyber fraud UPI digital arrest",
    "ransomware cyberattack data breach investigation malware",
    "cybersecurity vulnerability exploit CVE security advisory patch",
    "United States cyberattack data breach ransomware",
    "global cyber attack incident breach Europe Asia Australia Africa",
    "CERT-In cybersecurity advisory vulnerability",
    "CISA cybersecurity advisory exploited vulnerability",
    "phishing scam fraud identity theft payment app banking",
    "cloud SaaS supply chain cyber incident data leak",
    "OT ICS industrial control system cybersecurity advisory",
    "data breach exposed database account takeover credential theft",
    "botnet DDoS malware infostealer cybercrime investigation",
    "cyber attack data breach ransomware Asia Pacific Japan South Korea Singapore",
    "cyber attack data breach ransomware Europe Germany France Netherlands Poland",
    "cyber attack data breach ransomware Africa Nigeria Kenya South Africa",
    "cyber attack data breach ransomware Latin America Brazil Mexico Argentina",
    "cyber attack data breach ransomware Middle East Israel Saudi Arabia UAE",
    "cyber attack data breach ransomware Canada Australia New Zealand",
    "site:cert-in.org.in cybersecurity advisory vulnerability",
    "site:cyber.gov.au cyber security alert incident",
    "site:ncsc.gov.uk cyber attack data breach ransomware",
    "site:cert.europa.eu cyber security incident advisory",
    "industrial control system OT ICS cyber attack vulnerability",
    "cloud identity supply chain compromise breach exposed credentials",
    "dark web leak site ransomware victim cybercrime public reporting",
    "APT threat actor espionage campaign cyber attack investigation",
    "remote code execution RCE CVE vulnerability exploit security patch",
    "credential leak initial access broker underground cybercrime forum",
]
FEEDS = [
    ("BleepingComputer", "https://www.bleepingcomputer.com/feed/"),
    ("The Hacker News", "https://feeds.feedburner.com/TheHackersNews"),
    ("SecurityWeek", "https://feeds.feedburner.com/securityweek"),
    ("Krebs on Security", "https://krebsonsecurity.com/feed/"),
    ("SANS Internet Storm Center", "https://isc.sans.edu/rssfeed_full.xml"),
    ("NCSC UK", "https://www.ncsc.gov.uk/api/1/services/v1/all-rss-feed.xml"),
    ("CERT-EU Advisories", "https://cert.europa.eu/publications/security-advisories-rss"),
    ("CERT/CC Vulnerability Notes", "https://www.kb.cert.org/vuls/atomfeed/"),
    ("Canadian Centre for Cyber Security", "https://www.cyber.gc.ca/api/cccs/atom/v1/get?feed=alerts_advisories&lang=en"),
    ("JPCERT/CC English", "https://www.jpcert.or.jp/english/rss/jpcert-en.rdf"),
    ("BSI Germany Advisories", "https://wid.cert-bund.de/content/public/securityAdvisory/rss"),
    ("NCSC Netherlands", "https://advisories.ncsc.nl/rss/advisories"),
    ("CERT Polska", "https://cert.pl/en/rss.xml"),
    ("HKCERT Security Bulletins", "https://www.hkcert.org/getrss/security-bulletin"),
    ("PortSwigger Research", "https://portswigger.net/research/rss"),
    ("Ars Technica Security", "https://arstechnica.com/security/feed/"),
    ("Zero Day Initiative Advisories", "https://www.zerodayinitiative.com/rss/published"),
    ("Google News · CERT-In advisories", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[5]) + "&hl=en-IN&gl=IN&ceid=IN:en"),
    ("Google News · CISA advisories", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[6]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · phishing & financial fraud", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[7]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · cloud & supply chain", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[8]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · OT / ICS security", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[9]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · data exposure & identity", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[10]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · botnets & malware", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[11]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · India & banking", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[0]) + "&hl=en-IN&gl=IN&ceid=IN:en"),
    ("Google News · incidents", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[1]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · vulnerabilities", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[2]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · US incidents", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[3]) + "&hl=en-US&gl=US&ceid=US:en"),
    ("Google News · global incidents", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[4]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · Asia Pacific", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[12]) + "&hl=en-SG&gl=SG&ceid=SG:en"),
    ("Google News · Europe", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[13]) + "&hl=en-GB&gl=GB&ceid=GB:en"),
    ("Google News · Africa", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[14]) + "&hl=en-ZA&gl=ZA&ceid=ZA:en"),
    ("Google News · Latin America", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[15]) + "&hl=es-419&gl=MX&ceid=MX:es"),
    ("Google News · Middle East", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[16]) + "&hl=en-AE&gl=AE&ceid=AE:en"),
    ("Google News · Canada / Oceania", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[17]) + "&hl=en-CA&gl=CA&ceid=CA:en"),
    ("Google News · CERT-In source search", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[18]) + "&hl=en-IN&gl=IN&ceid=IN:en"),
    ("Google News · Australia source search", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[19]) + "&hl=en-AU&gl=AU&ceid=AU:en"),
    ("Google News · UK source search", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[20]) + "&hl=en-GB&gl=GB&ceid=GB:en"),
    ("Google News · EU source search", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[21]) + "&hl=en-GB&gl=GB&ceid=GB:en"),
    ("Google News · OT / ICS incidents", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[22]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · cloud / identity incidents", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[23]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · dark web public reporting", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[24]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · APT / threat actors", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[25]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · RCE / CVE vulnerabilities", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[26]) + "&hl=en&gl=US&ceid=US:en"),
    ("Google News · underground credential markets", "https://news.google.com/rss/search?q=" + urllib.parse.quote(GOOGLE_QUERIES[27]) + "&hl=en&gl=US&ceid=US:en"),
]
TERMS = re.compile(r"cyber|hack|breach|ransom|phish|fraud|malware|spyware|vulnerab|exploit|attack|bank|banking|scam|data leak|data theft|security flaw|incident|investigat|digital forensics|CERT-In|CERT IN|CISA|credential|botnet|ddos|extortion|identity theft|upi|payment|financial crime|zero.day|patch|CVE-\\d{4}-\\d+|remote code execution|\\bRCE\\b|threat actor|\\bAPT\\d+|dark web|underground|initial access broker|leak site|supply.chain", re.I)
INDIA = re.compile(r"india|indian|upi|rbi|reserve bank|bank of india|hdfc|icici|sbi|axis bank|paytm|phonepe|aadhaar|CERT-In|NPCI|financial fraud", re.I)
FRAUD = re.compile(r"fraud|scam|phish|upi|payment|bank|banking|identity theft|credential|financial crime|social engineering|smishing|vishing", re.I)
RANSOM = re.compile(r"ransomware|ransom|extortion|locker|double extortion", re.I)
VULN = re.compile(r"vulnerab|CVE-\d{4}-\d+|exploit|zero.day|patch|security flaw|privilege escalation", re.I)
INVEST = re.compile(r"investigat|police|arrest|forensic|law enforcement|prosecut|charges|cybercrime unit|operation", re.I)

# Country mentions are extracted from published story text, not inferred as attack origins.
# Coordinates are approximate country-centre markers for the visual map only.
COUNTRY_RULES = [
    ("IN", "India", 78.96, 20.59, r"\bIndia\b|\bIndian\b|\bNew Delhi\b|\bMumbai\b|\bBengaluru\b|\bBangalore\b|\bHyderabad\b|\bChennai\b|\bKolkata\b|\bPune\b|\bGurugram\b|\bNoida\b"),
    ("US", "United States", -98.58, 39.83, r"\bUnited States\b|\bU\.S\.A?\.?\b|\bAmerican\b|\bU\.S\.-based\b|\bVirginia\b|\bMaryland\b|\bKansas\b|\bWyoming\b|\bMissouri\b|\bCalifornia\b|\bNew York\b|\bTexas\b|\bWashington\b|\bFlorida\b|\bIllinois\b|\bMassachusetts\b|\bPennsylvania\b|\bOhio\b|\bColorado\b|\bOregon\b|\bArizona\b|\bNevada\b|\bMichigan\b|\bNorth Carolina\b|\bSouth Carolina\b|\bTennessee\b|\bKentucky\b|\bIndiana\b|\bAlabama\b|\bMinnesota\b|\bWisconsin\b|\bIowa\b|\bUtah\b|\bOklahoma\b|\bConnecticut\b|\bNew Jersey\b|\bRhode Island\b|\bNew Mexico\b|\bMontana\b|\bIdaho\b|\bMaine\b|\bAlaska\b|\bHawaii\b|\bDelaware\b|\bArkansas\b|\bLouisiana\b|\bVermont\b|\bNew Hampshire\b|\bWest Virginia\b|\bNorth Dakota\b|\bSouth Dakota\b"),
    ("GB", "United Kingdom", -3.44, 55.38, r"\bUnited Kingdom\b|\bBritain\b|\bBritish\b|\bUK\b|\bNCSC-UK\b"),
    ("CN", "China", 103.82, 35.86, r"\bChina\b|\bChinese\b"),
    ("RU", "Russia", 105.32, 61.52, r"\bRussia\b|\bRussian\b"),
    ("UA", "Ukraine", 31.17, 48.38, r"\bUkraine\b|\bUkrainian\b"),
    ("IL", "Israel", 34.85, 31.05, r"\bIsrael\b|\bIsraeli\b"),
    ("IR", "Iran", 53.69, 32.43, r"\bIran\b|\bIranian\b"),
    ("PK", "Pakistan", 69.35, 30.38, r"\bPakistan\b|\bPakistani\b"),
    ("JP", "Japan", 138.25, 36.20, r"\bJapan\b|\bJapanese\b"),
    ("KR", "South Korea", 127.98, 36.64, r"\bSouth Korea\b|\bSouth Korean\b"),
    ("DE", "Germany", 10.45, 51.17, r"\bGermany\b|\bGerman\b"),
    ("FR", "France", 2.21, 46.23, r"\bFrance\b|\bFrench\b"),
    ("CA", "Canada", -106.35, 56.13, r"\bCanada\b|\bCanadian\b"),
    ("AU", "Australia", 133.78, -25.27, r"\bAustralia\b|\bAustralian\b"),
    ("SG", "Singapore", 103.82, 1.35, r"\bSingapore\b|\bSingaporean\b"),
    ("BR", "Brazil", -51.93, -14.24, r"\bBrazil\b|\bBrazilian\b"),
    ("ZA", "South Africa", 22.94, -30.56, r"\bSouth Africa\b|\bSouth African\b"),
    ("NG", "Nigeria", 8.68, 9.08, r"\bNigeria\b|\bNigerian\b"),
    ("KE", "Kenya", 37.91, -0.02, r"\bKenya\b|\bKenyan\b"),
    ("MX", "Mexico", -102.55, 23.63, r"\bMexico\b|\bMexican\b"),
    ("AR", "Argentina", -63.62, -38.42, r"\bArgentina\b|\bArgentinian\b|\bArgentine\b"),
    ("ID", "Indonesia", 113.92, -0.79, r"\bIndonesia\b|\bIndonesian\b"),
    ("TR", "Türkiye", 35.24, 38.96, r"\bTürkiye\b|\bTurkey\b|\bTurkish\b"),
    ("NL", "Netherlands", 5.29, 52.13, r"\bNetherlands\b|\bDutch\b"),
    ("ES", "Spain", -3.75, 40.46, r"\bSpain\b|\bSpanish\b"),
    ("IT", "Italy", 12.57, 41.87, r"\bItaly\b|\bItalian\b"),
    ("PL", "Poland", 19.15, 51.92, r"\bPoland\b|\bPolish\b"),
    ("TW", "Taiwan", 120.96, 23.70, r"\bTaiwan\b|\bTaiwanese\b"),
    ("NZ", "New Zealand", 174.89, -40.90, r"\bNew Zealand\b|\bNew Zealander\b"),
    ("AE", "United Arab Emirates", 53.85, 23.42, r"\bUnited Arab Emirates\b|\bUAE\b|\bEmirati\b"),
    ("SA", "Saudi Arabia", 45.08, 23.89, r"\bSaudi Arabia\b|\bSaudi\b"),
    ("PH", "Philippines", 121.77, 12.88, r"\bPhilippines\b|\bFilipino\b"),
    ("VN", "Vietnam", 108.28, 14.06, r"\bVietnam\b|\bVietnamese\b"),
    ("TH", "Thailand", 100.99, 15.87, r"\bThailand\b|\bThai\b"),
    ("EG", "Egypt", 30.80, 26.82, r"\bEgypt\b|\bEgyptian\b"),
    ("SE", "Sweden", 18.64, 60.13, r"\bSweden\b|\bSwedish\b"),
    ("CH", "Switzerland", 8.23, 46.82, r"\bSwitzerland\b|\bSwiss\b"),
    ("BE", "Belgium", 4.47, 50.50, r"\bBelgium\b|\bBelgian\b"),
    ("AT", "Austria", 14.55, 47.52, r"\bAustria\b|\bAustrian\b"),
    ("PL", "Poland", 19.15, 51.92, r"\bPoland\b|\bPolish\b"),
]

def countries_mentioned(value):
    text = value or ""
    found = []
    for code, name, lon, lat, pattern in COUNTRY_RULES:
        if re.search(pattern, text, re.I):
            found.append(code)
    return found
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

def attack_classification(title, summary):
    title_text = title or ""
    title_lower = title_text.lower()
    blob = title_text + " " + (summary or "")
    # Prefer the headline's stated incident type; broad article wording can mention
    # fraud, exploits, or advisories without describing the incident itself.
    title_rules = [
        ("Ransomware / extortion", re.compile(r"ransomware|ransom|extortion", re.I)),
        ("Phishing / social engineering", re.compile(r"phish|smish|vish|spoof|social engineering", re.I)),
        ("Denial-of-service (DDoS)", re.compile(r"ddos|denial.of.service", re.I)),
        ("Malware / credential theft", re.compile(r"malware|trojan|spyware|botnet|infostealer|credential.stealing|exploit kit|malicious code", re.I)),
        ("Data breach / exposure", re.compile(r"data breach|breach exposes|breach exposed|data leak|records exposed|customer records|unauthorized access|unauthorised access|admin console breach", re.I)),
        ("Data privacy / disclosure", re.compile(r"sharing .* data|sharing .* titles|exposes .* chat|discloses .* data|privacy incident|data disclosure|shared .* titles", re.I)),
        ("Vulnerability / security advisory", re.compile(r"vulnerab|CVE-\d{4}-\d+|security flaw|security advisory|zero.day|patch(?:es)?\b|advisory|exploit(?:s|ed)?\b", re.I)),
        ("Financial fraud / scam", re.compile(r"\b(?:financial fraud|bank fraud|payment fraud|investment scam|cyber fraud|fraud scheme|scam campaign|fraudsters|scammers|cyber scams?)\b", re.I)),
        ("Cybercrime investigation", INVEST),
    ]
    for label, pattern in title_rules:
        if pattern.search(title_text):
            return label
    summary_rules = [
        ("Ransomware / extortion", RANSOM),
        ("Phishing / social engineering", re.compile(r"phish|smish|vish|spoof|social engineering", re.I)),
        ("Denial-of-service (DDoS)", re.compile(r"ddos|denial.of.service", re.I)),
        ("Malware / credential theft", re.compile(r"malware|trojan|spyware|botnet|infostealer|credential.stealing|exploit kit|malicious code", re.I)),
        ("Data breach / exposure", re.compile(r"data breach|data leak|exfiltrat|exposed database|breach exposes|records exposed|unauthorized access|unauthorised access", re.I)),
        ("Data privacy / disclosure", re.compile(r"privacy incident|data disclosure|sharing .* data|shared .* titles", re.I)),
        ("Vulnerability / security advisory", re.compile(r"vulnerab|CVE-\d{4}-\d+|security flaw|security advisory|zero.day|patch|advisory", re.I)),
        ("Cybercrime investigation", INVEST),
    ]
    for label, pattern in summary_rules:
        if pattern.search(blob):
            return label
    return "Cybersecurity incident"

def affected_organization(title, summary):
    blob = title + " " + summary
    known = re.compile(r"\b(?:HDFC Bank|ICICI Bank|State Bank of India|SBI|Axis Bank|Bank of Baroda|Punjab National Bank|Canara Bank|Kotak Mahindra Bank|Paytm|PhonePe|Google Pay|NPCI|RBI|CERT-In|CISA|Microsoft|Apple|Google|Amazon Web Services|AWS|Cloudflare|Cisco|Fortinet|Palo Alto Networks|Ivanti|ServiceNow|Oracle|SAP|Adobe|Meta|Facebook|WhatsApp|Telegram|Salesforce|Okta|Snowflake|CrowdStrike|MGM Resorts|Change Healthcare|UnitedHealth Group|Marriott|Toyota|Qantas|British Airways|NHS|European Commission|ProjectDiscovery|Anthropic|Sift|Foxit|Zapier|Chemist Warehouse|HaloPSA|iOS|iPhone|Android|Windows|Linux|Chrome|Firefox)\b", re.I)
    match = known.search(blob)
    if match:
        name = match.group(0).strip()
        aliases = {"sbi": "State Bank of India", "aws": "Amazon Web Services", "ios": "iOS / iPhone users", "iphone": "iOS / iPhone users"}
        return aliases.get(name.lower(), name)
    lead = re.match(r"^([A-Z][A-Za-z0-9&.'’-]*(?:\s+[A-Z][A-Za-z0-9&.'’-]*){0,3})(?=\s+(?:Confirms|Admits|Reports|Discloses|Says|Suffers|Breach|Hack|Warns|Urges|Fixes|Patches|Exposes|Faces|Investigates|Targets|Launches|Finds|Reveals|Orders|Pushes|Own|Hit|Shuts|Affected|Customers|Users)\b)", title)
    if lead and lead.group(1).lower() not in {"new year", "security researchers", "cybersecurity researchers", "new ios"}:
        return lead.group(1).strip()
    institution = re.search(r"\b([A-Z][A-Za-z0-9&.'’-]*(?:\s+[A-Z][A-Za-z0-9&.'’-]*){0,4}\s+(?:Bank|Hospital|University|Agency|Ministry|Department|Council|Authority|Airport|Airlines|Telecom|Health|Insurance|Police|City|County|District))\b", blob)
    if institution:
        return institution.group(1).strip()
    if re.search(r"\b(?:iOS|iPhone|Android|Windows|Linux|Chrome|Firefox)\b", blob, re.I):
        return "Affected platform / users"
    return "Organization not named in source"

def fetch(url):
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=10) as response:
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
        combined_text = title + " " + summary
        if not TERMS.search(combined_text):
            continue
        # Keep the feed incident-focused; generic dark-web directory/listicle articles
        if re.search(r"\b(?:top \d+|best \d+|list of|guide to|what is|how to|forums? in \d{4}|channels? in \d{4})\b", title, re.I) and re.search(r"dark web|deep web|telegram groups?|forums?", title, re.I) and not re.search(r"breach|leak|stolen|ransomware|attack|hacked|compromis|victim|malware|fraud|scam|extortion|credentials? for sale", combined_text, re.I):
        if re.search(r"\\b(?:top \\d+|best \\d+|list of|guide to|what is|how to|forums? in \\d{4}|channels? in \\d{4})\\b", title, re.I) and re.search(r"dark web|deep web|telegram groups?|forums?", title, re.I) and not re.search(r"breach|leak|stolen|ransomware|attack|hacked|compromis|victim|malware|fraud|scam|extortion|credentials? for sale", combined_text, re.I):
            continue
        if published and published > NOW + timedelta(hours=12):
            continue
        # Keep recent reporting; if a publisher omits its date, keep it but do not invent one.
        if published and published < NOW - timedelta(days=21):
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
            "countries": countries_mentioned(title + " " + summary),
            "attackType": attack_classification(title, summary),
            "affectedOrganization": affected_organization(title, summary),
        })
    return found
def fetch_and_extract(source, url):
    return extract_items(fetch(url), source)

def article_publication_date(url):
    """Read publisher metadata; RSS update timestamps can differ from first publication."""
    try:
        request = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(request, timeout=4) as response:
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
    # Fetch public feeds concurrently so a slow publisher cannot block global coverage.
    with ThreadPoolExecutor(max_workers=10) as pool:
        # Submit fetch + parse as a single task; source names remain attached to each result.
        pending = {pool.submit(fetch_and_extract, source, url): (source, url) for source, url in FEEDS}
        for future in as_completed(pending):
            source, _url = pending[future]
            try:
                items = future.result()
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
    stories = stories[:200]
    # Verify first-publication metadata for the newest stories, with a modest request budget.
    for item in stories[:25]:
        published = article_publication_date(item["url"])
        if published:
            item["published"] = published.isoformat().replace("+00:00", "Z")
            item["dateConfidence"] = "article"
    stories.sort(key=lambda item: (item.get("published") or item.get("feedDate") or ""), reverse=True)
    payload = {
        "generatedAt": NOW.isoformat().replace("+00:00", "Z"),
        "nextScheduledUpdate": (NOW.replace(second=0, microsecond=0) + timedelta(minutes=(30 - NOW.minute % 30))).isoformat().replace("+00:00", "Z"),
        "updateFrequency": "every 30 minutes; browser checks every 60 seconds",
        "sourcesChecked": source_health,
        "mapSignals": [
            {
                "country": code,
                "countryName": next((row[1] for row in COUNTRY_RULES if row[0] == code), code),
                "lon": next((row[2] for row in COUNTRY_RULES if row[0] == code), 0),
                "lat": next((row[3] for row in COUNTRY_RULES if row[0] == code), 0),
                "title": story["title"],
                "url": story["url"],
                "source": story["source"],
                "published": story.get("published"),
                "feedDate": story.get("feedDate"),
                "dateConfidence": story.get("dateConfidence", "feed"),
                "categories": story.get("categories", []),
                "attackType": story.get("attackType") or attack_classification(story["title"], story.get("summary", "")),
                "affectedOrganization": story.get("affectedOrganization") or affected_organization(story["title"], story.get("summary", "")),
            }
            for story in stories for code in story.get("countries", [])
        ],
        "stories": stories,
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Sources attempted: {len(FEEDS)}; successful: {sum(1 for row in source_health if row['status'] == 'ok')}; unique stories saved: {len(stories)} to {OUTPUT}")
    if not stories:
        raise SystemExit("No stories fetched from any source; refusing to publish an empty feed.")
if __name__ == "__main__":
    main()
