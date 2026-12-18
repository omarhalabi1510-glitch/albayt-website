"""Update the dated Booking guest-rating snapshot when the listing can be read.

The snapshot lives in content/property.json and in the two live pages (site/index.html and
site/en/index.html), which show it in the first screen and in the reviews section.
A blocked or ambiguous page leaves the last snapshot untouched. Booking.com usually answers
automated requests with a challenge page, so expect the snapshot to change only by hand.
"""
import json
import re
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://www.booking.com/hotel/il/hbyt-mas-39-ada.en-gb.html'

def extract_rating(html):
    scores = set(re.findall(r'(?:b_review_score|reviewScore|review_score|ratingValue)["\s:=]+(\d+(?:\.\d+)?)', html))
    counts = set(re.findall(r'(?:b_review_nr|reviewCount|review_nr)["\s:=]+(\d+)', html))
    if len(scores) != 1 or len(counts) != 1: return None
    score = round(float(scores.pop()), 1)
    count = int(counts.pop())
    if not 0 <= score <= 10 or count < 1: return None
    return score, count

PAGES = {'he': ROOT/'site'/'index.html', 'en': ROOT/'site'/'en'/'index.html'}
MONTHS = {'he': ['ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יוני', 'יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳'],
          'en': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec']}

def update_page(html, lang, score, count, checked_at):
    """Write a new snapshot into a live page: its rating data and the text shown before scripts run."""
    def data(match):
        facts = json.loads(match.group(2))
        facts.update(score=score, reviewCount=count, checkedAt=checked_at)
        return match.group(1) + json.dumps(facts, ensure_ascii=False, separators=(',', ':')) + match.group(3)
    html, found = re.subn(r'(<script id="rating-data" type="application/json">)(.*?)(</script>)', data, html, flags=re.S)
    if found != 1: raise ValueError(f'{lang}: no single rating data block')
    labels = json.loads(re.search(r'<script id="rating-data" type="application/json">(.*?)</script>', html, re.S).group(1))['labels']
    day = datetime.strptime(checked_at, '%Y-%m-%dT%H:%M:%SZ')
    date = f'{day.day} ב{MONTHS[lang][day.month-1]} {day.year}' if lang == 'he' else f'{day.day} {MONTHS[lang][day.month-1]} {day.year}'
    based = labels['ratingBased'].replace('{count}', str(count))
    band = labels.get('ratingWord9') if 9 <= score < 9.5 and labels.get('ratingWord9') else labels['ratingOut']
    html = re.sub(r'<bdi class="score">[\d.]+</bdi>', f'<bdi class="score">{score:.1f}</bdi>', html)
    html = re.sub(r'<span class="rating-line">[^<]*</span>', f'<span class="rating-line">{band} · {based}</span>', html)
    html = re.sub(r'(<div class="big-rating" data-rating>.*?<span class="rating-copy"><span>)[^<]*(</span>)', lambda m: f"{m.group(1)}{labels['ratingOut']}, {based}{m.group(2)}", html, flags=re.S)
    html = re.sub(r'(<div class="big-rating" data-rating>.*?)<time datetime="[^"]*">[^<]*</time>', lambda m: f'{m.group(1)}<time datetime="{checked_at}">{labels["ratingChecked"].replace("{date}", date)}</time>', html, flags=re.S)
    return html

def main():
    path = ROOT/'content'/'property.json'
    facts = json.loads(path.read_text())
    try:
        request = urllib.request.Request(URL, headers={'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en-GB,en'})
        with urllib.request.urlopen(request, timeout=20) as response:
            html = response.read().decode('utf-8', 'replace')
    except Exception:
        print('Booking rating page was not readable; kept the last snapshot.')
        return
    found = extract_rating(html)
    if not found:
        print('No single Booking rating in the page; kept the last snapshot.')
        return
    score, count = found
    checked_at = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    facts['rating'].update(score=score, reviewCount=count, checkedAt=checked_at)
    path.write_text(json.dumps(facts, ensure_ascii=False, indent=2)+'\n')
    for lang, page in PAGES.items():
        page.write_text(update_page(page.read_text(), lang, score, count, checked_at))
    print(f'Updated rating snapshot to {score:.1f} from {count} reviews.')

if __name__ == '__main__': main()
