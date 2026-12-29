#!/usr/bin/env python3
"""Copy src/ to app/, draw the icons, write the manifest and service worker, zip it."""
import hashlib, json, shutil, zipfile
from pathlib import Path
from PIL import Image, ImageDraw
R = Path(__file__).resolve().parent.parent
SRC, APP = R / 'src', R / 'app'
shutil.rmtree(APP, ignore_errors=True)
shutil.copytree(SRC, APP)
import re
files_ = sorted(p.name for p in (SRC / 'js').glob('s-*.js'))
html = (APP / 'index.html').read_text()
html = re.sub(r'<!--sports-->.*<!--/sports-->', '<!--sports-->' + ''.join('<script src="js/%s"></script>\n' % f for f in files_) + '<!--/sports-->', html, flags=re.S)
(APP / 'index.html').write_text(html)

def icon(size, mask=False):
    S = 1024
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, S - 1, S - 1], 0 if mask else 220, fill=(22, 104, 214, 255))
    k = .78 if mask else .98
    def p(x, y): return (512 + (x - 512) * k, 512 + (y - 512) * k)
    w = (255, 255, 255, 255)
    # a medal with a running figure
    d.polygon([p(330, 110), p(450, 110), p(540, 400), p(420, 400)], fill=(214, 51, 108, 255))
    d.polygon([p(694, 110), p(574, 110), p(484, 400), p(604, 400)], fill=(255, 255, 255, 255))
    d.ellipse([*p(252, 340), *p(772, 860)], fill=(255, 196, 30, 255))
    d.ellipse([*p(302, 390), *p(722, 810)], fill=(255, 255, 255, 255))
    blue = (22, 104, 214, 255)
    d.ellipse([*p(540, 440), *p(620, 520)], fill=blue)
    for a_, b_ in [((545, 530), (465, 625)), ((540, 540), (620, 600)), ((465, 625), (560, 675)), ((560, 675), (520, 765)), ((465, 625), (380, 690)), ((540, 540), (455, 525)), ((455, 525), (420, 575)), ((620, 600), (670, 560))]:
        d.line([p(*a_), p(*b_)], fill=blue, width=int(46 * k))
        for q in (a_, b_):
            d.ellipse([*p(q[0] - 23, q[1] - 23), *p(q[0] + 23, q[1] + 23)], fill=blue)
    return im.resize((size, size), Image.LANCZOS)

icon(192).save(APP / 'icon-192.png')
icon(512).save(APP / 'icon-512.png')
icon(512, True).save(APP / 'icon-mask-512.png')
icon(180, True).convert('RGB').save(APP / 'apple-touch-icon.png')
(APP / 'manifest.webmanifest').write_text(json.dumps({
    "id": "./", "name": "运动 360 · World Sports 360", "short_name": "运动360", "start_url": "./", "scope": "./",
    "display": "standalone", "background_color": "#f4f7fb", "theme_color": "#1668d6",
    "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
              {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
              {"src": "icon-mask-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, ensure_ascii=False))
(APP / '.nojekyll').write_text('')
files = sorted(str(p.relative_to(APP)) for p in APP.rglob('*') if p.is_file() and p.name != '.nojekyll')
v = hashlib.sha1(b''.join((APP / f).read_bytes() for f in files)).hexdigest()[:8]
(APP / 'sw.js').write_text("""const C='ws360-%s',F=%s;
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('ws360-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
""" % (v, json.dumps(['./'] + files)))
with zipfile.ZipFile(R / 'world-sports-360-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for p in sorted(APP.rglob('*')):
        if p.is_file():
            z.write(p, str(p.relative_to(APP)))
print('built', v, len(files) + 1, 'files', sum((APP / f).stat().st_size for f in files) // 1024, 'KB')

# one self-contained page (for a private preview link): everything inlined
html = (APP / 'index.html').read_text()
import base64
def js(path):
    return (APP / path).read_text().replace('</script', '<\\/script')
html = html.replace('<link rel="stylesheet" href="app.css">', '<style>' + (APP / 'app.css').read_text() + '</style>')
html = re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?', '', html)
thumbs = {p.stem: 'data:image/jpeg;base64,' + base64.b64encode(p.read_bytes()).decode() for p in sorted((APP / 'img').glob('*.jpg'))} if (APP / 'img').exists() else {}
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: ('<script>window.THUMBS=' + json.dumps(thumbs) + ';</script>\n' if m.group(1) == 'js/app.js' else '') + '<script>' + js(m.group(1)) + '</script>', html)
(R / 'world-sports-360.html').write_text(html)
print('single file', (R / 'world-sports-360.html').stat().st_size // 1024, 'KB')
