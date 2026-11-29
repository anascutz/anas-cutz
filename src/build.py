#!/usr/bin/env python3
"""Baut ../index.html aus template.html.

Vorher einmal:  cd src && npm install
Dann:           python3 src/build.py            -> index.html (live)
                python3 src/build.py --test     -> src/test/test.html (mit nachgebautem Supabase aus test/mock.js)
"""
import base64, json, os, re, sys, time
BUILD = str(int(time.time()))

HERE = os.path.dirname(os.path.abspath(__file__))
NM = os.path.join(HERE, 'node_modules')
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()

imgs = sorted(f for f in os.listdir(os.path.join(HERE, 'images')) if f.lower().endswith('.jpg'))
imgs = ['data:image/jpeg;base64,' + b64(os.path.join(HERE, 'images', f)) for f in imgs]
F = os.path.join(NM, '@fontsource')
t = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for k, v in {
    '__F_BEBAS__': b64(os.path.join(F, 'bebas-neue/files/bebas-neue-latin-400-normal.woff2')),
    '__F_B500__': b64(os.path.join(F, 'barlow-condensed/files/barlow-condensed-latin-500-normal.woff2')),
    '__F_B600__': b64(os.path.join(F, 'barlow-condensed/files/barlow-condensed-latin-600-normal.woff2')),
    '__F_B700__': b64(os.path.join(F, 'barlow-condensed/files/barlow-condensed-latin-700-normal.woff2')),
    '__IMGS__': json.dumps(imgs),
    '__BUILD__': BUILD,
    '__OWNER_IMG__': 'data:image/jpeg;base64,' + b64(os.path.join(HERE, 'assets', 'owner.jpg')),
    '__I18N__': open(os.path.join(HERE, 'i18n.js'), encoding='utf-8').read(),
}.items():
    t = t.replace(k, v)

if '--test' in sys.argv:
    mock = open(os.path.join(HERE, 'test', 'mock.js'), encoding='utf-8').read()
    out = t.replace('__SUPABASE_LIB__', mock)
    out = re.sub(r"var SUPABASE_URL = '[^']*';", "var SUPABASE_URL = 'https://x.supabase.co';", out)
    out = out.replace("location.protocol==='https:'", 'true')
    open(os.path.join(HERE, 'test', 'test.html'), 'w', encoding='utf-8').write(out)
    print('src/test/test.html')
else:
    lib = open(os.path.join(NM, '@supabase/supabase-js/dist/umd/supabase.js'), encoding='utf-8').read()
    assert '</script' not in lib.lower()
    open(os.path.join(HERE, '..', 'index.html'), 'w', encoding='utf-8').write(t.replace('__SUPABASE_LIB__', lib))
    open(os.path.join(HERE, '..', 'version.txt'), 'w').write(BUILD)
    print('index.html')
