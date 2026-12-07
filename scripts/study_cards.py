"""Attach the hand-authored worked examples and visual comparisons to each card."""

import json


def expand_study_cards(lessons, root):
    raw_signs = json.loads((root / 'dist/wegcode-visuals-raw.json').read_text(encoding='utf-8'))
    signs = {entry['id']: entry['images'][0]['file'] for entry in raw_signs}
    details = {}
    for line in (root / 'scripts/study-card-examples.txt').read_text(encoding='utf-8').splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        key, visuals, situation, reasoning, variation = (value.strip() for value in line.split('|'))
        images = []
        for item in visuals.split(';'):
            ref, caption = (value.strip() for value in item.split('=', 1))
            if ref.isdecimal():
                ref = f'exam-scene-{int(ref):03}.svg'
            elif ref.startswith('wv-'):
                ref = signs[ref]
            assert (root / 'dist/assets' / ref).is_file(), f'{key}: missing visual {ref}'
            images.append(dict(file=ref, caption=caption))
        assert key not in details and all((situation, reasoning, variation, *images)), key
        details[key] = dict(visuals=images, example=dict(situation=situation, reasoning=reasoning, variation=variation))

    for lesson in lessons:
        for index, card in enumerate(lesson['cards'], start=1):
            key = f'{lesson["id"]}.{index}'
            card.update(details.pop(key))
            card['image'] = card['visuals'][0]['file']
    assert not details, f'Unexpected study card IDs: {list(details)}'
