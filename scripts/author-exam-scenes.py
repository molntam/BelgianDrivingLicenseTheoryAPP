"""Create original, deterministic visual-context practice diagrams (no network).

Editorial scene specifications live beside each question in exam-readiness-questions.json.
These are original teaching diagrams, not photographs or copies of official exam items.
"""
import hashlib
import base64
import json
import math
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist/assets'
W, H = 1100, 720
BLUE = '#1674d1'
SIGN_IMAGES = {}
for _card in json.loads((ROOT/'dist/visual-guide.json').read_text(encoding='utf-8')):
    if _card['id'].startswith(('wv-66-', 'wv-67-', 'wv-68-', 'wv-69-', 'wv-70-', 'wv-71-')):
        SIGN_IMAGES.setdefault(_card.get('code'), _card['images'][0]['file'])
EMBEDDED_ASSETS = set()


def text(x, y, value, size=24, fill='#172837', anchor='middle', weight='600'):
    return f'<text x="{x}" y="{y}" font-family="Arial, sans-serif" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{fill}">{escape(str(value))}</text>'


def rect(x, y, w, h, fill, stroke='none', sw=2, r=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def line(x1, y1, x2, y2, color='#fff', width=5, dash=''):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{width}" stroke-dasharray="{dash}" stroke-linecap="round"/>'


def circle(x, y, r, fill, stroke='none', sw=2):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def arrow(x, y, angle=0, color='white', length=68, width=12):
    return f'<g transform="translate({x} {y}) rotate({angle})">' + line(0, length/2, 0, -length/2, color, width) + f'<path d="M -19 {-length/2+19} L 0 {-length/2} L 19 {-length/2+19}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="round"/></g>'


def car(item):
    x, y = item['x'], item['y']
    kind = item.get('type', 'car')
    angle = item.get('angle', 0)
    c = item.get('color', BLUE if item.get('ego') else '#e3624e')
    width = 64 if kind in ('truck', 'bus', 'tram') else 52
    height = 130 if kind in ('truck', 'bus', 'tram') else 96
    s = f'<g transform="translate({x} {y}) rotate({angle})">'
    for xx in (-width/2-4, width/2-4):
        s += rect(xx, -height/2+13, 8, 24, '#202a30', r=3) + rect(xx, height/2-37, 8, 24, '#202a30', r=3)
    s += rect(-width/2, -height/2, width, height, c, '#203746', 2, 11)
    s += rect(-width/2+7, -height/2+18, width-14, 22, '#c8efff', '#244454', 2, 4)
    s += rect(-width/2+7, height/2-24, width-14, 14, '#c8efff', '#244454', 2, 3)
    s += rect(-width/2+3, -height/2+4, 11, 6, '#fff7b8', r=2) + rect(width/2-14, -height/2+4, 11, 6, '#fff7b8', r=2)
    s += rect(-width/2+3, height/2-10, 11, 6, '#ff2b2b', r=2) + rect(width/2-14, height/2-10, 11, 6, '#ff2b2b', r=2)
    if kind in ('police', 'ambulance'):
        s += rect(-23, -7, 46, 14, '#fff', r=2)
        s += rect(-22, -6, 18, 12, '#1379ff' if item.get('blue') else '#8394a8', r=2)
        s += rect(4, -6, 18, 12, '#1379ff' if item.get('blue') else '#8394a8', r=2)
        s += text(0, 25, '+' if kind == 'ambulance' else 'P', 23, '#fff')
        if item.get('blue'):
            for xx in (-40, 40):
                s += line(xx, -15, xx*1.3, -25, '#228dff', 4) + line(xx, 0, xx*1.3, 0, '#228dff', 4)
    elif kind in ('bus', 'tram'):
        s += text(0, 16, 'TRAM' if kind == 'tram' else 'BUS', 18, '#fff')
    if item.get('indicator'):
        xx = -width/2 if item['indicator'] == 'left' else width/2-8
        s += rect(xx, -height/2+10, 9, 14, '#ffb800', '#f7d479', 3, 2)
        s += rect(xx, height/2-21, 9, 14, '#ffb800', '#f7d479', 3, 2)
    s += '</g>'
    if item.get('ego'):
        s += rect(x-38, y+65, 76, 31, '#fff', BLUE, 2, 6) + text(x, y+87, 'Jij', 23, BLUE)
    if item.get('label'):
        s += circle(x+49, y-45, 20, '#fff', '#203746') + text(x+49, y-37, item['label'], 23)
    if 'siren' in item:
        sx, sy = item.get('statusX', max(115, min(900, x))), item.get('statusY', max(95, y-100))
        s += rect(sx-110, sy-29, 220, 45, '#fff', '#34465d', 2, 6)
        s += text(sx, sy+1, 'SIRENE AAN' if item['siren'] else 'SIRENE UIT', 22, '#1564b5' if item['siren'] else '#5a626c')
    return s


def person(item, bike=False):
    x, y = item['x'], item['y']
    s = f'<g transform="translate({x} {y}) rotate({item.get("angle", 0)})">'
    if bike:
        s += circle(-18, 13, 16, 'none', '#182b36', 4) + circle(22, 13, 16, 'none', '#182b36', 4)
        s += '<path d="M-18 13 L-5-7 L9 13 L-18 13 L15-10 L22 13 M10-10 H23" fill="none" stroke="#182b36" stroke-width="4"/>'
        s += circle(-3, -30, 8, '#ffd5aa', '#182b36') + line(-3, -20, 4, -3, '#ffc233', 9) + line(4, -3, -5, 13, '#172837', 5)
    else:
        s += circle(0, -26, 10, '#ffd5aa', '#182b36') + line(0, -13, 0, 14, item.get('color', '#ffc233'), 13)
        s += line(0, 12, -12, 34, '#172837', 6) + line(0, 12, 12, 34, '#172837', 6)
        s += line(0, -6, -17, 8, '#172837', 5) + line(0, -6, 17, 4, '#172837', 5)
    return s + '</g>'


def sign(item):
    x, y = item['x'], item['y']
    code = item.get('code', '')
    s = line(x, y+40, x, y+105, '#62717a', 7)
    official_code = {'cyclezone':'F111','homezone':'F12a'}.get(code,code)
    if official_code in ('A1a','B1','B5','B9','B19','B21','C1','E1','E3','F5','F7','D7','F111','F12a'):
        filename = SIGN_IMAGES[official_code]
        EMBEDDED_ASSETS.add(filename)
        data = base64.b64encode((OUT/filename).read_bytes()).decode('ascii')
        width, height = (132,150) if official_code in ('F111','F12a') else (110,110)
        s += f'<image x="{x-width/2}" y="{y-height/2}" width="{width}" height="{height}" href="data:image/png;base64,{data}" preserveAspectRatio="xMidYMid meet"/>'
        if item.get('plate'):
            s += rect(x-87, y+83, 174, 49, '#fff', '#233642', 2, 3) + text(x, y+114, item['plate'], 20)
        return s
    if code in ('B1', 'yield'):
        s += f'<path d="M{x-46} {y-30} H{x+46} L{x} {y+46} Z" fill="white" stroke="#d92c32" stroke-width="10" stroke-linejoin="round"/>'
    elif code in ('B5', 'stop'):
        points = ' '.join(f'{x+48*math.cos(math.pi/8+i*math.pi/4):.1f},{y+48*math.sin(math.pi/8+i*math.pi/4):.1f}' for i in range(8))
        s += f'<polygon points="{points}" fill="#cf2632" stroke="white" stroke-width="5"/>' + text(x, y+9, 'STOP', 24, '#fff')
    elif code in ('B9', 'priority'):
        s += f'<path d="M{x} {y-49} L{x+49} {y} L{x} {y+49} L{x-49} {y} Z" fill="white" stroke="#263946" stroke-width="2"/><path d="M{x} {y-36} L{x+36} {y} L{x} {y+36} L{x-36} {y} Z" fill="#ffdf21"/>'
    elif code in ('B19', 'B21'):
        if code == 'B19':
            s += circle(x, y, 46, '#fff', '#d92c32', 9)
        else:
            s += rect(x-46, y-49, 92, 98, '#1267be', '#fff', 3, 3)
        s += arrow(x-16, y+3, 0, '#d92c32' if code == 'B19' else '#fff', 51, 7)
        s += arrow(x+17, y, 180, '#233642' if code == 'B19' else '#e44444', 51, 7)
    elif code == 'C1':
        s += circle(x, y, 46, '#dc2835', '#fff', 3) + rect(x-34, y-10, 68, 20, '#fff')
    elif code in ('E1', 'E3'):
        s += circle(x, y, 46, '#1a66b8', '#dc2835', 8) + line(x-30, y+30, x+30, y-30, '#dc2835', 8)
        if code == 'E3':
            s += line(x-30, y-30, x+30, y+30, '#dc2835', 8)
    elif code == 'speed':
        s += circle(x, y, 46, '#fff', '#d92c32', 9) + text(x, y+14, item.get('value', 50), 38)
    elif code in ('zone30', 'endzone30'):
        s += rect(x-62, y-78, 124, 156, '#fff', '#172837', 3, 3) + text(x, y-48, 'ZONE', 21) + circle(x, y+5, 40, '#fff', '#d92c32', 7) + text(x, y+18, '30', 35)
        if code == 'endzone30':
            for dd in (-20, 0, 20):
                s += line(x-48+dd/2, y+57, x+36+dd/2, y-37, '#73818b', 8)
    elif code in ('F5', 'F7'):
        s += rect(x-57, y-51, 114, 102, '#0c65bb', '#fff', 3, 4)
        s += '<g transform="translate(%s %s)"><path d="M-31 34 L-15-34 M31 34 L15-34 M-7 34 V21 M-7 8 V-5 M-7-18 V-31 M-42-8 H42" stroke="white" fill="none" stroke-width="7"/></g>' % (x, y)
        if code == 'F7':
            s += line(x-47, y+43, x+47, y-43, '#d52532', 11)
    elif code in ('cyclezone', 'homezone'):
        s += rect(x-63, y-70, 126, 140, '#fff', '#233642', 3, 4) + text(x, y-41, 'ZONE', 20)
        if code == 'cyclezone':
            s += rect(x-53, y-29, 106, 80, '#146cbe') + person({'x': x, 'y': y+9}, True)
        else:
            s += rect(x-53, y-29, 106, 80, '#146cbe') + text(x, y+26, '20', 41, '#fff')
    elif code in ('D1right', 'D1straight', 'D7'):
        s += circle(x, y, 46, '#1268bd', '#fff', 3)
        s += person({'x':x, 'y':y-2}, True) if code == 'D7' else arrow(x, y, 90 if code == 'D1right' else 0, '#fff', 58, 10)
    elif code in ('parking', 'accessible'):
        s += rect(x-45, y-50, 90, 100, '#1268bd', '#fff', 3, 3) + text(x, y+19, 'P' if code == 'parking' else '♿', 62, '#fff')
    elif code == 'height':
        s += circle(x, y, 46, '#fff', '#d92c32', 9) + text(x, y+11, item.get('value', '2,5 m'), 24)
        s += f'<path d="M{x-8} {y-34} H{x+8} L{x} {y-21} Z M{x-8} {y+35} H{x+8} L{x} {y+22} Z" fill="#172837"/>'
    elif code == 'discparking':
        s += rect(x-50,y-66,100,110,'#1268bd','#fff',3,3) + text(x,y+17,'P',72,'#fff')
        s += rect(x-65,y+55,130,78,'#fff','#233642',2,3)
        s += rect(x-42,y+65,84,57,'#1268bd',r=3) + circle(x,y+101,27,'#fff')
        s += f'<path d="M{x-29} {y+121} H{x+29} L{x} {y+94}Z" fill="#1268bd"/>'
        s += line(x,y+101,x+16,y+90,'#172837',3)
    elif code.startswith('danger'):
        s += f'<path d="M{x} {y-50} L{x+52} {y+40} H{x-52} Z" fill="white" stroke="#d92c32" stroke-width="9" stroke-linejoin="round"/>'
        s += text(x, y+26, item.get('value', '!'), 45)
    elif code == 'town':
        s += rect(x-90, y-61, 180, 122, '#fff', '#172837', 3, 2)
        s += f'<path d="M{x-67} {y-5} V{y-28} H{x-48} V{y-15} H{x-32} V{y-39} L{x-17} {y-50} L{x-2} {y-39} V{y-13} H{x+12} V{y-33} H{x+31} V{y-15} H{x+44} V{y-26} H{x+66} V{y-5} Z" fill="#172837"/>'
        s += text(x, y+40, item.get('value', 'GENT'), 28)
    if item.get('plate'):
        s += rect(x-87, y+65, 174, 49, '#fff', '#233642', 2, 3) + text(x, y+96, item['plate'], 20)
    return s


def officer(item):
    x, y = item['x'], item['y']
    side = item.get('view') == 'side'
    back = item.get('view') == 'back'
    s = rect(x-118, y-186, 236, 350, '#fff', '#34465d', 3, 12)
    s += text(x+29, y-155, 'POLITIE', 18, '#165ca1')
    if side:
        s += '<g transform="translate(-32 0)">'
    s += circle(x, y-77, 19, '#ffcfa4', '#283947')
    s += rect(x-23, y-99, 46, 11, '#153454', r=3)
    if not back:
        s += circle(x+9 if side else x-7, y-79, 2.5, '#172837')
        if not side:
            s += circle(x+7, y-79, 2.5, '#172837')
    s += rect(x-13 if side else x-24, y-51, 26 if side else 48, 86, '#223d64', r=5)
    s += rect(x-13 if side else x-24, y-38, 26 if side else 48, 29, '#f1ef57')
    s += line(x-10, y+33, x-15, y+113, '#223d64', 14) + line(x+10, y+33, x+17, y+113, '#223d64', 14)
    if item.get('gesture') == 'raised':
        s += line(x-21, y-38, x-46, y-75, '#223d64', 12) + line(x-46, y-75, x-46, y-160, '#223d64', 12)
        s += rect(x-52, y-178, 12, 24, '#ffcfa4', '#283947', 1, 5)
        s += line(x+21, y-38, x+50, y+4, '#223d64', 12)
    elif side:
        s += line(x, y-34, x+8, y-27, '#223d64', 17) + circle(x+9, y-27, 9, '#ffcfa4')
        s += text(x, y+146, 'zijaanzicht', 17)
    else:
        s += line(x-23, y-35, x-77, y-35, '#223d64', 13) + line(x+23, y-35, x+77, y-35, '#223d64', 13)
        s += circle(x-84, y-35, 8, '#ffcfa4') + circle(x+84, y-35, 8, '#ffcfa4')
        s += text(x, y+146, 'rugzijde' if back else 'vooraanzicht', 17)
    if side:
        s += '</g>'
        # A literal plan-view inset resolves the foreshortened arm direction.
        sx, sy = x+70, y+10
        s += rect(sx-33, sy-100, 66, 190, '#edf4f8', '#7891a3', 1, 5)
        s += text(sx, sy-79, 'BOVEN', 11)
        s += line(sx, sy-62, sx, sy+14, '#184e7f', 7)
        s += circle(sx, sy-24, 10, '#f3e949', '#184e7f', 2)
        s += arrow(sx, sy+49, 0, BLUE, 31, 5)
        s += text(sx, sy+80, 'Jij', 13, BLUE)
    return s


def road(scene):
    layout = scene.get('layout', 'straight')
    s = rect(0, 0, W, H, '#dfe9dc')
    s += rect(319, 0, 462, H, '#c4c9ca') + rect(345, 0, 410, H, '#565f66')
    s += line(356, 0, 356, H, '#fff', 4) + line(744, 0, 744, H, '#fff', 4)
    if layout == 'bend':
        path = 'M550 800 V470 Q550 240 300 240 H-100'
        s = rect(0,0,W,H,'#dfe9dc')
        s += f'<path d="{path}" fill="none" stroke="#c4c9ca" stroke-width="462"/><path d="{path}" fill="none" stroke="#565f66" stroke-width="410"/>'
        s += f'<path d="{path}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="27 24"/>'
        s += '<path d="M350 720 V470 Q350 440 300 440 H0 M750 720 V470 Q750 40 300 40 H0" stroke="white" stroke-width="4" fill="none"/>'
    elif layout == 'junction':
        s += rect(0, 223, W, 274, '#c4c9ca') + rect(0, 247, W, 226, '#565f66')
        s += line(0, 255, 344, 255, '#fff', 4) + line(756, 255, W, 255, '#fff', 4)
        s += line(0, 465, 344, 465, '#fff', 4) + line(756, 465, W, 465, '#fff', 4)
        s += line(550, 0, 550, 235, '#fff', 4, '24 23') + line(550, 482, 550, H, '#fff', 4, '24 23')
        s += line(0, 360, 335, 360, '#fff', 4, '24 23') + line(765, 360, W, 360, '#fff', 4, '24 23')
    elif layout == 'motorway':
        s += rect(333, 0, 28, H, '#71836b') + line(365, 0, 365, H, '#ddd', 6)
        s += line(480, 0, 480, H, '#fff', 5, '36 27') + line(617, 0, 617, H, '#fff', 5, '36 27')
        if scene.get('exit'):
            s += '<path d="M745 590 C810 440 840 300 1100 190 L1100 320 C940 390 900 510 880 720 H746Z" fill="#565f66"/>'
            s += '<path d="M753 590 C810 440 840 300 1100 195" stroke="white" stroke-width="5" fill="none"/>'
            s += '<path d="M775 510 L865 478 L810 614Z" fill="#fff" opacity=".8"/>'
            for yy in range(520, 620, 18):
                s += line(777, yy, 819, yy-15, '#565f66', 7)
    elif layout == 'rail':
        s += rect(0, 233, W, 97, '#9da197')
        for xx in range(0, W, 35):
            s += line(xx, 239, xx+12, 327, '#6b5b48', 8)
        for yy in (250, 260, 302, 312):
            s += line(0, yy, W, yy, '#dadcda', 5)
        s += line(355, 370, 745, 370, '#fff', 8)
    else:
        center = scene.get('center', 'broken')
        if center != 'none':
            s += line(550, 0, 550, H, '#fff', 5, '27 24' if center == 'broken' else '')
        if center == 'combined':
            s += line(562, 0, 562, H, '#fff', 5, '27 24')
        if layout == 'driveway':
            s += rect(790,277,310,156,'#bbb5a9')
            for xx in range(820,1100,38):
                s += line(xx,280,xx,430,'#d6d1c7',2)
            s += rect(755,0,55,H,'#d0d4d4')
            s += line(755,0,755,H,'#a9b1b2',3) + line(810,0,810,H,'#a9b1b2',3)
            s += rect(1000,259,18,35,'#5b6265') + rect(1000,416,18,35,'#5b6265')
            s += line(1010,279,1080,263,'#344754',7) + line(1010,433,1080,449,'#344754',7)
            for xx in range(1020,1081,14):
                s += line(xx,264,xx,278,'#344754',3) + line(xx,432,xx,447,'#344754',3)
    if scene.get('wet'):
        for x, y in ((391, 100), (646, 272), (435, 470), (689, 620), (590, 81)):
            s += f'<ellipse cx="{x}" cy="{y}" rx="37" ry="12" fill="#92bed5" opacity=".7"/>'
        for x in range(30, 1100, 66):
            s += line(x, 68, x-17, 112, '#9ac2d6', 3)
    if scene.get('fog'):
        s += '<rect width="1100" height="400" fill="url(#fog)"/>'
    if layout == 'tunnel':
        s += '<path d="M282 0 H818 V250 Q550 35 282 250Z" fill="#2a343b"/>'
        for yy in (25, 76, 126):
            s += line(352, yy, 748, yy, '#f6e4ab', 9)
    for item in scene.get('items', []):
        typ = item.get('type')
        x, y = item.get('x', 0), item.get('y', 0)
        if typ in ('car', 'van', 'truck', 'bus', 'tram', 'police', 'ambulance'):
            s += car(item)
        elif typ in ('pedestrian', 'child', 'cyclist'):
            s += person(item, typ == 'cyclist')
        elif typ == 'sign':
            s += sign(item)
        elif typ == 'officer':
            s += officer(item)
        elif typ == 'arrow':
            s += arrow(x, y, item.get('angle', 0), item.get('color', '#fff'), item.get('length', 68))
        elif typ == 'zebra':
            for xx in range(370, 738, 46):
                s += rect(xx, y-27, 29, 54, '#fff')
        elif typ == 'cyclepath':
            s += rect(x-31, 0, 62, H, '#b86654') + line(x-29, 0, x-29, H, '#fff', 3, '14 12') + line(x+29, 0, x+29, H, '#fff', 3, '14 12')
        elif typ == 'stopline':
            s += line(item.get('x1', 566), y, item.get('x2', 738), y, '#fff', 10)
        elif typ == 'sharks':
            for xx in range(580, 730, 39):
                s += f'<path d="M{xx-13} {y+13} L{xx+13} {y+13} L{xx} {y-13}Z" fill="white"/>'
        elif typ == 'obstacle':
            ww, hh = item.get('w', 98), item.get('h', 105)
            s += rect(x-ww/2, y-hh/2, ww, hh, '#edb63f', '#3d4449', 3, 4)
            for yy in range(int(y-hh/2)+8, int(y+hh/2), 25):
                s += line(x-ww/2+8, yy, x+ww/2-8, yy+9, '#3d4449', 8)
        elif typ == 'ball':
            s += circle(x,y,22,'#ffd63e','#806724',3)
            s += f'<path d="M{x} {y-11} L{x+11} {y-3} L{x+7} {y+10} H{x-7} L{x-11} {y-3}Z" fill="#514a31"/>'
        elif typ == 'windsock':
            s += line(x,y-116,x,y+110,'#73838e',7)
            for n in range(6):
                xa, xb = n*25, (n+1)*25
                topa, topb = -100+xa*.18, -100+xb*.18
                bota, botb = -40-xa*.10, -40-xb*.10
                s += f'<path d="M{x+xa} {y+topa} L{x+xb} {y+topb} L{x+xb} {y+botb} L{x+xa} {y+bota}Z" fill="{["#e34c3f","#fff"][n%2]}" stroke="#645950" stroke-width="1"/>'
        elif typ == 'screen':
            s += rect(x-80,y-75,160,150,'#526447','#243a2b',3,6)
            for xx in range(x-70,x+71,18):
                s += line(xx,y-65,xx,y+65,'#344e31',8)
        elif typ == 'label':
            lines = item.get('text', '').split('|')
            width = item.get('w', 230)
            s += rect(x-width/2, y-30, width, 24+len(lines)*29, '#fff', '#607383', 2, 7)
            for index, val in enumerate(lines):
                s += text(x, y+index*29, val, item.get('size', 23))
        elif typ == 'board':
            ww = item.get('w', 338)
            vals = item.get('lines', [])
            s += rect(x-ww/2, y-43, ww, 53+len(vals)*41, item.get('color', '#0b5c9c'), '#fff', 4, 5)
            for index, val in enumerate(vals):
                s += text(x, y+index*41, val, item.get('size', 28), '#fff')
        elif typ == 'light':
            s += rect(x-23, y-64, 46, 145, '#1c2730', '#72838c', 3, 8)
            for yy, color in ((y-40, 'red'), (y+7, 'amber'), (y+53, 'green')):
                s += circle(x, yy, 17, {'red':'#ff333d','amber':'#ffb52e','green':'#52e68a'}[color] if item.get('state') == color else '#39434a')
        elif typ == 'barrier':
            s += line(x, y, x+item.get('length', 340), y-0 if item.get('down', True) else y-160, '#fff', 14)
            for dd in range(20, item.get('length', 340), 46):
                s += line(x+dd, y, x+dd+22, y, '#e4343e', 15)
        elif typ == 'railred':
            s += rect(x-60, y-26, 120, 52, '#172837', r=5) + circle(x-31, y, 19, '#ff333d' if item.get('red', True) else '#ddd') + circle(x+31, y, 19, '#ff333d' if item.get('red', True) else '#ddd')
        elif typ == 'disc':
            s += rect(x-66, y-55, 132, 110, '#165fb9', '#fff', 3, 4) + text(x, y-23, 'P', 25, '#fff') + rect(x-51, y-6, 102, 47, '#fff', r=4) + text(x, y+28, item.get('value', '10:30'), 28)
        elif typ == 'mark':
            s += line(x, y, item['x2'], item['y2'], item.get('color', '#ffcc3a'), item.get('width', 5), item.get('dash', ''))
    return s


def panels(scene):
    s = rect(0, 0, W, H, '#e4edf3')
    title = scene.get('heading', '')
    if title:
        s += text(550, 73, title, 32)
    cards = scene.get('cards', [])
    count = len(cards)
    width = min(455, (1010 - (count-1)*22)/max(1, count))
    total = count*width+(count-1)*22
    for i, card in enumerate(cards):
        x = (1100-total)/2+i*(width+22)
        y = 112
        color = card.get('color', '#fff')
        s += rect(x, y, width, 522, color, '#3b5265', 3, 12)
        if card.get('label'):
            s += circle(x+36, y+37, 22, '#213e5a') + text(x+36, y+45, card['label'], 25, '#fff')
        typ = card.get('type', 'list')
        if typ == 'fuel':
            s += rect(x+width/2-58, y+100, 116, 190, '#d6e2e9', '#344d60', 4, 10)
            shape = card.get('shape', 'square')
            sx, sy = x+width/2, y+174
            value = card.get('value', 'B7')
            if shape == 'circle':
                s += circle(sx, sy, 45, '#fff', '#172837', 7)
            elif shape == 'diamond':
                s += f'<path d="M{sx} {sy-49} L{sx+49} {sy} L{sx} {sy+49} L{sx-49} {sy}Z" fill="white" stroke="#172837" stroke-width="6"/>'
            else:
                s += rect(sx-45, sy-45, 90, 90, '#fff', '#172837', 7, 2)
            s += text(sx, sy+12, value, 31)
            s += f'<path d="M{sx+57} {y+121} Q{sx+103} {y+116} {sx+97} {y+230} Q{sx+93} {y+275} {sx+63} {y+253}" stroke="#263e50" stroke-width="11" fill="none"/>'
        elif typ == 'form':
            front = card.get('side', 'front') == 'front'
            sx, sy = x+26, y+81
            ww = width-52
            s += rect(sx, sy, ww, 337, '#fffdf1', '#8795a1', 2)
            s += rect(sx, sy, ww, 35, '#d3e3f3' if front else '#f0e7cd') + text(sx+ww/2, sy+24, 'VOORZIJDE' if front else 'ACHTERZIJDE', 22)
            if front:
                s += line(sx+ww/2, sy+40, sx+ww/2, sy+203, '#576b7c', 2)
                s += text(sx+ww*.25, sy+64, 'A', 29, '#1a65ab') + text(sx+ww*.75, sy+64, 'B', 29, '#e4a123')
                for yy in range(90, 200, 24):
                    s += line(sx+14, sy+yy, sx+ww/2-14, sy+yy, '#a9b8bd', 2) + line(sx+ww/2+14, sy+yy, sx+ww-14, sy+yy, '#a9b8bd', 2)
                s += rect(sx+14, sy+215, ww-28, 64, '#edf1f0', '#718491', 1)
                s += line(sx+ww/2, sy+217, sx+ww/2, sy+274, '#718491', 3) + line(sx+15, sy+247, sx+ww-15, sy+247, '#718491', 3)
                s += text(sx+ww/2, sy+301, '15. Handtekeningen', 18)
                if card.get('signed'):
                    s += f'<path d="M{sx+17} {sy+323} q24-24 24-5 t24-2 M{sx+ww/2+12} {sy+325} q18-31 23-9 t25-5" fill="none" stroke="#286bb0" stroke-width="3"/>'
                if card.get('highlight') == 'sketch':
                    s += rect(sx+10, sy+211, ww-20, 72, 'none', '#ec8d23', 6)
                elif card.get('highlight') == 'signature':
                    s += rect(sx+9, sy+284, ww-18, 50, 'none', '#ec8d23', 5)
            else:
                s += text(sx+ww/2, sy+70, 'Mijn aanvullende gegevens', 18)
                for yy in range(96, 316, 32):
                    s += line(sx+16, sy+yy, sx+ww-16, sy+yy, '#a9b8bd', 2)
        elif typ == 'dashboard':
            s += rect(x+25, y+95, width-50, 163, '#243446', '#8598a7', 3, 16)
            s += text(x+width/2, y+185, card.get('symbol', 'ABS'), 45, card.get('warningColor', '#efb52f'))
        elif typ == 'tyre':
            for tx in (-38, 38):
                s += rect(x+width/2+tx-19, y+107, 38, 131, '#293845', r=13)
                for yy in range(118, 228, 19):
                    s += line(x+width/2+tx-12, y+yy, x+width/2+tx+12, y+yy+6, '#6b7884', 4)
            s += text(x+width/2, y+287, card.get('value', ''), 30)
        start_y = y+450 if typ == 'form' else y+338 if typ in ('fuel', 'dashboard', 'tyre') else y+110
        for j, val in enumerate(card.get('lines', [])):
            s += text(x+width/2, start_y+j*39, val, card.get('size', 23))
    if scene.get('footer'):
        s += rect(80, 651, 940, 48, '#fff', '#718491', 2, 8) + text(550, 683, scene['footer'], 24)
    return s


def create_scenes():
    OUT.mkdir(parents=True, exist_ok=True)
    questions = json.loads((ROOT/'scripts/exam-readiness-questions.json').read_text(encoding='utf-8'))
    credits = []
    for q in questions:
        EMBEDDED_ASSETS.clear()
        scene = q['scene']
        body = panels(scene) if scene.get('mode') == 'panels' else road(scene)
        description = escape(q['visualCue'])
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title desc"><title id="title">Traffic practice scene</title><desc id="desc">{description}</desc><defs><linearGradient id="fog" x2="0" y2="1"><stop stop-color="#eef2ef" stop-opacity=".98"/><stop offset="1" stop-color="#eef2ef" stop-opacity="0"/></linearGradient></defs>{body}<rect x="6" y="6" width="1088" height="708" rx="13" fill="none" stroke="#344d60" stroke-width="2"/></svg>'
        filename = q['image']
        (OUT/filename).write_text(svg, encoding='utf-8')
        credits.append(dict(file=filename, label=q.get('imageAlt') or q['visualCue'], kind='diagram', width=W, height=H, source='Original local vector teaching diagram; not an official examination image', author='Drive B learning app; official sign symbols from the separately credited Wegcode assets where embedded', license='Original drawing: CC0-1.0. Embedded sign images retain their separately recorded Wegcode source terms.', licenseUrl='https://creativecommons.org/publicdomain/zero/1.0/', embeddedAssets=sorted(EMBEDDED_ASSETS), changes='Created from the accompanying editorial scene specification; official sign pictograms embedded without modification where listed', sha256=hashlib.sha256(svg.encode()).hexdigest()))
    (ROOT/'scripts/exam-scene-assets.json').write_text(json.dumps(credits, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'Authored {len(credits)} original context scene SVGs')


if __name__ == '__main__':
    create_scenes()
