"""Import the visual provisions of the current 1975 Belgian traffic regulation.

Python standard library + Pillow (for image dimensions / optional QA sheets).
Run from any directory. Existing source images are reused; --refresh refreshes
the HTML snapshot. --extract-only lets the content author work before downloads.
This deliberately excludes site navigation, advertising and editorial notes.
"""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import time
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://www.wegcode.be/nl/regelgeving/1975120109~hra8v386pu'
SNAPSHOT = ROOT / '.openai' / 'wegcode-source.html'
ASSETS = ROOT / 'dist' / 'assets'
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}
SIGN = re.compile(r'(?<![A-Za-z0-9])([ABCDEF]\d{1,3}[a-z]*(?:\.\d+)?)(?![A-Za-z0-9])')
PROVISION = re.compile(r'^(\d+(?:[a-z]+)?(?:\.\d+)+)\b')


class Node:
    def __init__(self, tag, attrs=(), parent=None):
        self.tag, self.attrs, self.parent = tag, dict(attrs), parent
        self.children = []

    def descendants(self, tag=None):
        for child in self.children:
            if isinstance(child, Node):
                if tag is None or child.tag == tag:
                    yield child
                yield from child.descendants(tag)

    def text(self):
        if self.tag in {'img', 'script', 'style'} or 'notification' in self.attrs.get('class', '').split():
            return ''
        parts = []
        for child in self.children:
            if isinstance(child, str):
                parts.append(child)
            elif child.tag == 'br':
                parts.append('\n')
            else:
                parts.append(child.text())
                if child.tag in {'p', 'li', 'tr', 'td'}:
                    parts.append('\n')
        lines = [' '.join(line.replace('\xa0', ' ').split()) for line in ''.join(parts).splitlines()]
        return '\n'.join(line for line in lines if line).strip()


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = self.current = Node('root')

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs, self.current)
        self.current.children.append(node)
        if tag not in VOID:
            self.current = node

    def handle_startendtag(self, tag, attrs):
        self.current.children.append(Node(tag, attrs, self.current))

    def handle_endtag(self, tag):
        current = self.current
        while current is not self.root:
            if current.tag == tag:
                self.current = current.parent
                return
            current = current.parent

    def handle_data(self, data):
        self.current.children.append(data)


def fetch(url):
    for attempt in range(5):
        try:
            request = Request(url, headers={'User-Agent': 'Mozilla/5.0 (Belgian driving study resource importer)'})
            with urlopen(request, timeout=45) as response:
                return response.read()
        except Exception:
            if attempt == 4:
                raise
            time.sleep(2 ** attempt)


def slug(text):
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


def group(article):
    return {
        '66': 'warning', '67': 'priority', '68': 'prohibition',
        '69': 'mandatory', '70': 'parking', '71': 'information',
    }.get(article, 'signals' if article.startswith(('61', '62', '63', '64')) else
          'markings' if article in {'72', '73', '74', '75', '76', '77'} else 'rules')


def image_data(nodes):
    images = []
    seen = set()
    for node in nodes:
        url = urljoin(SOURCE, node.attrs.get('src', ''))
        if not url.startswith('https://www.wegcode.be/media/image/orig/'):
            raise ValueError(f'Unexpected image URL inside regulation: {url}')
        if url in seen:
            continue
        seen.add(url)
        suffix = Path(urlparse(url).path).suffix.lower()
        file = 'wegcode-' + Path(urlparse(url).path).name
        images.append({'file': file, 'sourceUrl': url, 'alt': node.attrs.get('alt', '').strip()})
    return images


def provision_for(node, article):
    text = node.text()
    match = PROVISION.match(text)
    provision = match.group(1) if match and match.group(1).startswith(article + '.') else None
    anchor = None
    for a in node.descendants('a'):
        candidate = a.attrs.get('name') or a.attrs.get('id')
        if candidate and (candidate.startswith(article + '.') or candidate.startswith('art' + article + '.') or candidate.startswith('art-' + article + '.')):
            anchor = candidate
            if not provision:
                provision = re.sub(r'^art-?', '', candidate)
            break
    return provision, anchor


def extract(html, checked_on):
    tree = Tree()
    tree.feed(html)
    content = next(n for n in tree.root.descendants('div') if 'stickytoc-content' in n.attrs.get('class', '').split())
    blocks = [n for n in content.children if isinstance(n, Node)]
    article_sections = []
    current = None
    for block in blocks:
        if block.tag == 'h5':
            match = re.match(r'Artikel (\d+(?:[a-z]+)?(?:/\d+)?)\b', block.text())
            if match:
                article = match.group(1)
                anchor = next((a.attrs.get('id') for a in block.descendants('a') if a.attrs.get('id')), block.attrs.get('id'))
                current = {'article': article, 'anchor': anchor, 'title': block.text(), 'blocks': []}
                article_sections.append(current)
        elif block.tag in {'h2', 'h3'}:
            current = None
        elif current is not None and 'notification' not in block.attrs.get('class', '').split():
            current['blocks'].append(block)
    cards = []
    all_source_images = []
    for section in article_sections:
        article = section['article']
        units = section['blocks']
        current_provision, current_anchor, context_start = article, section['anchor'], 0
        provision_state = []
        handled_provisions = set()
        for index, block in enumerate(units):
            provision, anchor = provision_for(block, article)
            if provision and block.tag != 'table':
                current_provision, context_start = provision, index
                current_anchor = anchor or section['anchor']
            provision_state.append((current_provision, current_anchor, context_start))
        for index, block in enumerate(units):
            source_images = list(block.descendants('img'))
            if not source_images:
                continue
            all_source_images.extend(image_data(source_images))
            provision, anchor, start = provision_state[index]
            if block.tag == 'table':
                # Comments before a previous sign table belong to that table, not later tables.
                context_start = max([start] + [j+1 for j in range(start, index) if units[j].tag == 'table'])
                local_context = [n.text() for n in units[context_start:index] if n.text()]
                context = section['title']
                table_rows = list(block.descendants('tr'))
                for row_index, row in enumerate(table_rows):
                    imgs = list(row.descendants('img'))
                    if not imgs:
                        continue
                    explanatory_rows = [row]
                    next_index = row_index + 1
                    while next_index < len(table_rows) and not list(table_rows[next_index].descendants('img')):
                        explanatory_rows.append(table_rows[next_index])
                        next_index += 1
                    official = '\n'.join(n.text() for n in explanatory_rows if n.text())
                    codes = list(dict.fromkeys(SIGN.findall(official)))
                    # The row's first bold code is its identity; later references are rules, not variants.
                    strong = next((n.text() for r in explanatory_rows for n in r.descendants('strong') if SIGN.search(n.text())), '')
                    identity = SIGN.findall(strong) or codes[:1]
                    code = ' / '.join(identity) if identity else None
                    row_context = context
                    # The HTML keeps subsequent permanent signs in the same table as
                    # the four works signs, so this introductory caption is scoped.
                    if article == '71' and code in {'F79', 'F81', 'F83', 'F85'}:
                        row_context = '\n'.join([context] + local_context)
                    images = image_data(imgs)
                    card_id = f'wv-{slug(article)}-{slug(code) if code else Path(images[0]["file"]).stem[-10:]}'
                    if any(c['id'] == card_id for c in cards):
                        card_id += '-' + Path(images[0]['file']).stem[-10:]
                    cards.append({'id': card_id, 'article': article, 'provision': provision, 'anchor': anchor,
                                  'code': code, 'images': images, 'officialNl': official, 'contextNl': row_context,
                                  'group': group(article), 'sourceUrl': SOURCE + '#' + anchor, 'checkedOn': checked_on})
            else:
                # A diagram belongs to its numbered paragraph, including the adjacent legal explanation.
                inline_code = next((n.text() for n in block.descendants('strong') if SIGN.fullmatch(n.text().rstrip('.'))), None)
                if inline_code:
                    code = inline_code.rstrip('.')
                    cards.append({'id': f'wv-{slug(article)}-{slug(code)}', 'article': article,
                                  'provision': provision, 'anchor': anchor, 'code': code,
                                  'images': image_data(source_images), 'officialNl': block.text(),
                                  'contextNl': section['title'], 'group': group(article),
                                  'sourceUrl': SOURCE + '#' + anchor, 'checkedOn': checked_on})
                    continue
                original_start = start
                start = max([start] + [j+1 for j in range(start, index) if units[j].tag == 'table'])
                if start in handled_provisions:
                    continue
                handled_provisions.add(start)
                end = start
                while end < len(units) and provision_state[end][2] == original_start and units[end].tag != 'table':
                    end += 1
                context_units = units[start:end]
                source_images = [img for n in context_units
                                 if not any(SIGN.fullmatch(s.text().rstrip('.')) for s in n.descendants('strong'))
                                 for img in n.descendants('img')]
                official = '\n'.join(n.text() for n in context_units if n.text())
                # Some articles place their boundary signs before the numbered
                # rules. A caption containing only sign codes is not a meaning.
                if not SIGN.sub('', official).strip():
                    official = '\n'.join(n.text() for n in units if n.text())
                codes = list(dict.fromkeys(code for n in context_units if list(n.descendants('img')) for code in SIGN.findall(n.text())))
                if not codes:
                    codes = list(dict.fromkeys(i.attrs.get('alt', '') for i in source_images if SIGN.fullmatch(i.attrs.get('alt', ''))))
                images = image_data(source_images)
                code = ' / '.join(codes) if codes else None
                card_id = f'wv-{slug(article)}-{slug(provision)}-{Path(images[0]["file"]).stem[-10:]}'
                cards.append({'id': card_id, 'article': article, 'provision': provision, 'anchor': anchor,
                              'code': code, 'images': images, 'officialNl': official,
                              'contextNl': section['title'], 'group': group(article),
                              'sourceUrl': SOURCE + '#' + anchor, 'checkedOn': checked_on})
    by_id = {}
    for card in cards:
        if card['id'] in by_id:
            previous = by_id[card['id']]
            if previous['officialNl'] == card['officialNl'] and previous['images'] == card['images']:
                continue
            card['id'] += '-' + sha256(card['officialNl'].encode()).hexdigest()[:8]
        by_id[card['id']] = card
    cards = list(by_id.values())
    if len({c['id'] for c in cards}) != len(cards):
        raise ValueError('Duplicate contextual card IDs')
    covered = {i['sourceUrl'] for c in cards for i in c['images']}
    expected = {i['sourceUrl'] for i in all_source_images}
    if covered != expected:
        raise ValueError(f'Uncovered regulation images: {expected-covered}')
    if any(not c['officialNl'] for c in cards):
        raise ValueError('Image has no statutory explanation: ' + ', '.join(c['id'] for c in cards if not c['officialNl']))
    return cards


def download_manifest(cards, checked_on):
    unique = {}
    for card in cards:
        for image in card['images']:
            unique.setdefault(image['sourceUrl'], {'image': image, 'cards': []})['cards'].append(card)
    ASSETS.mkdir(exist_ok=True)
    def acquire(item):
        image, used_by = item['image'], item['cards']
        target = ASSETS / image['file']
        if not target.exists():
            target.write_bytes(fetch(image['sourceUrl']))
        from PIL import Image
        with Image.open(target) as picture:
            width, height = picture.size
            picture.verify()
        statutory_sign = any(c['group'] in {'warning', 'priority', 'prohibition', 'mandatory', 'parking', 'information'} for c in used_by)
        preferred = next((c for c in used_by if c['code'] and c['id'] == f'wv-{slug(c["article"])}-{slug(c["code"])}'), used_by[0])
        label = preferred['code'] or preferred['provision']
        return {'file': image['file'], 'label': f'Wegcode {label}', 'kind': 'regulation-visual',
                'width': width, 'height': height, 'source': 'Wegcode.be — published traffic regulation',
                'sourceUrl': preferred['sourceUrl'], 'downloadUrl': image['sourceUrl'],
                'author': 'Belgian traffic regulation; reproduced by Wegcode.be / Vias institute',
                'license': 'Official statutory sign design' if statutory_sign else 'Statutory illustration; source file reuse licence unspecified',
                'licenseUrl': None, 'checkedOn': checked_on,
                'changes': 'Original source file; no content changes',
                'rightsNote': 'Official government acts are outside Belgian copyright protection. Wegcode.be separately reserves rights in site content; no blanket Creative Commons licence is asserted for these source image files.',
                'termsUrl': 'https://www.wegcode.be/nl/algemene-voorwaarden',
                'sha256': sha256(target.read_bytes()).hexdigest(),
                'cardIds': [c['id'] for c in used_by]}
    with ThreadPoolExecutor(max_workers=4) as workers:
        return list(workers.map(acquire, unique.values()))


def contact_sheets(manifest):
    from PIL import Image, ImageDraw
    output = ROOT / '.openai' / 'wegcode-preview'
    output.mkdir(parents=True, exist_ok=True)
    for page_start in range(0, len(manifest), 60):
        chunk = manifest[page_start:page_start+60]
        rows = (len(chunk)+5)//6
        sheet = Image.new('RGB', (1440, rows*180), 'white')
        draw = ImageDraw.Draw(sheet)
        for index, item in enumerate(chunk):
            x, y = (index%6)*240, (index//6)*180
            with Image.open(ASSETS/item['file']) as im:
                im = im.convert('RGBA')
                im.thumbnail((220, 140))
                sheet.paste(im, (x+(240-im.width)//2, y+4+(140-im.height)//2), im)
            draw.text((x+8, y+148), item['label'][:34], fill='black')
            draw.text((x+8, y+163), item['file'][8:22], fill='gray')
        sheet.save(output/f'contact-{page_start//60+1:02}.jpg', quality=92)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--refresh', action='store_true')
    parser.add_argument('--extract-only', action='store_true')
    parser.add_argument('--contact-sheets', action='store_true')
    parser.add_argument('--checked-on', default=date.today().isoformat())
    args = parser.parse_args()
    SNAPSHOT.parent.mkdir(exist_ok=True)
    if args.refresh or not SNAPSHOT.exists():
        SNAPSHOT.write_bytes(fetch(SOURCE))
    html = SNAPSHOT.read_text(encoding='utf-8')
    cards = extract(html, args.checked_on)
    (ROOT/'dist'/'wegcode-visuals-raw.json').write_text(json.dumps(cards, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(f'Extracted {len(cards)} contextual cards with {len({i["file"] for c in cards for i in c["images"]})} unique image files.')
    if not args.extract_only:
        manifest = download_manifest(cards, args.checked_on)
        (ROOT/'scripts'/'wegcode-assets.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
        print(f'Validated {len(manifest)} local images; saved source, rights and hash metadata.')
        if args.contact_sheets:
            contact_sheets(manifest)


if __name__ == '__main__':
    main()
