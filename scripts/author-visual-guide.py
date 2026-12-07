"""Combine the Wegcode visual catalogue with original bilingual learning notes."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
raw = json.loads((root / 'dist/wegcode-visuals-raw.json').read_text(encoding='utf-8'))
overrides = json.loads((root / 'scripts/wegcode-learning.json').read_text(encoding='utf-8'))
by_id = {item['id']: item for item in raw}
if len(by_id) != len(raw):
    raise ValueError('Duplicate source visual IDs')
if len({item['id'] for item in overrides}) != len(overrides):
    raise ValueError('Duplicate learning-note IDs')
allowed = {'id', 'title', 'titleNl', 'explanation', 'explanationNl', 'remember',
           'rememberNl', 'lessonIds', 'keywords'}
for note in overrides:
    if note['id'] not in by_id or not set(note) <= allowed:
        raise ValueError(f'Invalid learning note: {note.get("id")}')
    for field in ('title', 'titleNl', 'explanation', 'explanationNl', 'remember', 'rememberNl'):
        if not isinstance(note.get(field), str) or not note[field].strip():
            raise ValueError(f'Missing {field} translation: {note["id"]}')
    if note['title'] == by_id[note['id']].get('code') or note['title'] == f'Article {by_id[note["id"]]["article"]}':
        raise ValueError(f'Visual title needs an English meaning: {note["id"]}')
if set(by_id) != {note['id'] for note in overrides}:
    raise ValueError('Every source visual needs a complete bilingual learning note')

group_lessons = {'warning': [1], 'priority': [19, 20], 'prohibition': [23],
                 'mandatory': [24], 'parking': [26, 27], 'information': [5, 6],
                 'signals': [18], 'markings': [2], 'road-diagrams': [1, 2], 'rules': [1, 2]}
notes = {note['id']: note for note in overrides}
guide = []
for item in raw:
    card = dict(item)
    card.setdefault('title', card.get('code') or f'Article {card["article"]}')
    card.setdefault('titleNl', card.get('code') or f'Artikel {card["article"]}')
    card.setdefault('explanation', '')
    card.setdefault('explanationNl', card['officialNl'])
    card.setdefault('remember', '')
    card.setdefault('rememberNl', '')
    card.setdefault('lessonIds', group_lessons.get(card['group'], []))
    card.setdefault('keywords', [])
    card.setdefault('checkedOn', '2026-10-11')
    card.update(notes.get(card['id'], {}))
    if card['article'] == '85':
        card['group'] = 'historical'
        card['lessonIds'] = []
    if not card.get('images') or not card.get('officialNl') or not card.get('sourceUrl'):
        raise ValueError(f'Incomplete visual card: {card["id"]}')
    for image in card['images']:
        if Path(image['file']).name != image['file'] or not (root / 'dist/assets' / image['file']).is_file():
            raise ValueError(f'Missing visual asset: {image["file"]}')
    if any(type(lesson) is not int or not 1 <= lesson <= 31 for lesson in card['lessonIds']):
        raise ValueError(f'Invalid lesson mapping: {card["id"]}')
    guide.append(card)
(root / 'dist/visual-guide.json').write_text(json.dumps(guide, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'Authored {len(guide)} visual learning cards, {sum(bool(x["explanation"]) for x in guide)} with bilingual learning notes.')
