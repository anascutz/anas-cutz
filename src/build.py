#!/usr/bin/env python3
"""Baut ../index.html aus template.html.

Vorher einmal:  cd src && npm install   (und global: npm i -g typescript)
Dann:           python3 src/build.py            -> index.html + lib/ + img/ (live)
                python3 src/build.py --test     -> src/test/test.html (mit nachgebautem Supabase aus test/mock.js)

Live werden Bilder und die Supabase-Bibliothek als eigene Dateien ausgeliefert
(index.html bleibt klein und lädt schneller). Die Bibliothek wird für ältere
iPhones in ES2017 umgewandelt.
"""
import base64, hashlib, json, os, re, shutil, subprocess, sys, time
BUILD = str(int(time.time()))

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
NM = os.path.join(HERE, 'node_modules')
TEST = '--test' in sys.argv
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
short = lambda p: hashlib.sha1(open(p, 'rb').read()).hexdigest()[:10]

img_files = sorted(f for f in os.listdir(os.path.join(HERE, 'images')) if f.lower().endswith('.jpg'))
owner = os.path.join(HERE, 'assets', 'owner.jpg')
if TEST:
    imgs = ['data:image/jpeg;base64,' + b64(os.path.join(HERE, 'images', f)) for f in img_files]
    owner_src = 'data:image/jpeg;base64,' + b64(owner)
else:
    out_img = os.path.join(ROOT, 'img')
    if os.path.isdir(out_img): shutil.rmtree(out_img)
    os.makedirs(out_img)
    imgs = []
    for f in img_files:
        src = os.path.join(HERE, 'images', f); name = 'g-' + short(src) + '.jpg'
        shutil.copyfile(src, os.path.join(out_img, name)); imgs.append('img/' + name)
    name = 'owner-' + short(owner) + '.jpg'
    shutil.copyfile(owner, os.path.join(out_img, name)); owner_src = 'img/' + name

F = os.path.join(NM, '@fontsource')
t = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
for k, v in {
    '__F_BEBAS__': b64(os.path.join(F, 'bebas-neue/files/bebas-neue-latin-400-normal.woff2')),
    '__F_B500__': b64(os.path.join(F, 'barlow-condensed/files/barlow-condensed-latin-500-normal.woff2')),
    '__F_B600__': b64(os.path.join(F, 'barlow-condensed/files/barlow-condensed-latin-600-normal.woff2')),
    '__F_B700__': b64(os.path.join(F, 'barlow-condensed/files/barlow-condensed-latin-700-normal.woff2')),
    '__IMGS__': json.dumps(imgs),
    '__BUILD__': BUILD,
    '__OWNER_IMG__': owner_src,
    '__I18N__': open(os.path.join(HERE, 'i18n.js'), encoding='utf-8').read(),
}.items():
    t = t.replace(k, v)

if TEST:
    mock = open(os.path.join(HERE, 'test', 'mock.js'), encoding='utf-8').read()
    out = t.replace('<script>__SUPABASE_LIB__</script>', '<script>' + mock + '</script>')
    out = re.sub(r"var SUPABASE_URL = '[^']*';", "var SUPABASE_URL = 'https://x.supabase.co';", out)
    out = out.replace("location.protocol==='https:'", 'true')
    open(os.path.join(HERE, 'test', 'test.html'), 'w', encoding='utf-8').write(out)
    print('src/test/test.html')
else:
    # Supabase-Bibliothek für ältere Browser umwandeln (?. ?? ??= {...x} catch{} -> ES2017)
    src = os.path.join(NM, '@supabase/supabase-js/dist/umd/supabase.js')
    gl = subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()
    js = subprocess.run(['node', '-e', """
const ts=require('typescript'),fs=require('fs');
const r=ts.transpileModule(fs.readFileSync(process.argv[1],'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2017,allowJs:true,module:ts.ModuleKind.None,removeComments:true}});
process.stdout.write(r.outputText);""", src], capture_output=True, text=True, env=dict(os.environ, NODE_PATH=gl), check=True).stdout
    assert len(js) > 100000
    out_lib = os.path.join(ROOT, 'lib')
    if os.path.isdir(out_lib): shutil.rmtree(out_lib)
    os.makedirs(out_lib)
    name = 'supabase-' + hashlib.sha1(js.encode()).hexdigest()[:10] + '.js'
    open(os.path.join(out_lib, name), 'w', encoding='utf-8').write(js)
    t = t.replace('<script>__SUPABASE_LIB__</script>', '<script src="lib/' + name + '"></script>')
    open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(t)
    open(os.path.join(ROOT, 'version.txt'), 'w').write(BUILD)
    print('index.html')
