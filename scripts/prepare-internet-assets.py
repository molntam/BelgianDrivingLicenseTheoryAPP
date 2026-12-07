"""Merge locally downloaded, individually credited internet assets into app credits."""
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urlparse

root = Path(__file__).resolve().parents[1]
asset_dir = root / 'dist/assets'
credits_path = asset_dir / 'credits.json'
credits = [item for item in json.loads(credits_path.read_text(encoding='utf-8'))
           if not item.get('sourceUrl') and not item['file'].startswith('exam-scene-')]
fields = {'file', 'label', 'kind', 'width', 'height', 'sourceUrl', 'author',
          'license', 'licenseUrl', 'downloadUrl', 'source', 'checkedOn', 'changes',
          'originalFileTitle', 'rightsNote', 'termsUrl'}
for filename in ('internet-photo-assets.json', 'internet-sign-assets.json', 'internet-gap-assets.json', 'wegcode-assets.json'):
    for source in json.loads((root / 'scripts' / filename).read_text(encoding='utf-8')):
        item = {key: value for key, value in source.items() if key in fields}
        wegcode = item.get('source', '').startswith('Wegcode')
        required_urls = ('sourceUrl', 'downloadUrl') if wegcode else ('sourceUrl', 'licenseUrl', 'downloadUrl')
        for key in required_urls:
            url = urlparse(item[key])
            if url.scheme != 'https' or not url.netloc:
                raise ValueError(f'Invalid {key}: {item["file"]}')
        for key in ('licenseUrl', 'termsUrl'):
            if item.get(key) and urlparse(item[key]).scheme != 'https':
                raise ValueError(f'Invalid {key}: {item["file"]}')
        if wegcode and not item.get('rightsNote'):
            raise ValueError(f'Missing source-image rights note: {item["file"]}')
        if not all(item.get(key) for key in ('label', 'author', 'license', 'width', 'height')):
            raise ValueError(f'Incomplete attribution: {item["file"]}')
        if Path(item['file']).name != item['file']:
            raise ValueError('Asset filenames must be basenames')
        file = asset_dir / item['file']
        content = file.read_bytes()
        if file.suffix == '.svg' and re.search(
            rb'<\s*(script|foreignObject)\b|\bon\w+\s*=|(?:href|src)\s*=\s*[\'"](?:https?:|//)',
            content, re.IGNORECASE):
            raise ValueError(f'Active or remote SVG content: {file.name}')
        item.setdefault('changes', 'No content changes; Wikimedia-provided rendering or preview.')
        item['sha256'] = hashlib.sha256(content).hexdigest()
        credits.append(item)
# Original teaching scenes have local authorship rather than a borrowed image URL.
for source in json.loads((root / 'scripts/exam-scene-assets.json').read_text(encoding='utf-8')):
    item = dict(source)
    if Path(item['file']).name != item['file']:
        raise ValueError('Scene filenames must be basenames')
    content = (asset_dir / item['file']).read_bytes()
    if re.search(rb'<\s*(script|foreignObject)\b|\bon\w+\s*=|(?:href|src)\s*=\s*[\'\"](?:https?:|//)', content, re.IGNORECASE):
        raise ValueError(f'Active or remote scene content: {item["file"]}')
    if not all(item.get(key) for key in ('label', 'author', 'license', 'width', 'height')):
        raise ValueError(f'Incomplete scene attribution: {item["file"]}')
    item['sha256'] = hashlib.sha256(content).hexdigest()
    credits.append(item)
if len({item['file'] for item in credits}) != len(credits):
    raise ValueError('Duplicate image credits')
credits_path.write_text(json.dumps(credits, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'Prepared {len(credits)} image credits, including {sum(bool(x.get("sourceUrl")) for x in credits)} internet images.')
