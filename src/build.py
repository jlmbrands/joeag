"""Builds public/index.html from index.src.html and the pixel data beside it.
   Run from the repository root:  python3 src/build.py"""
import os
here = os.path.dirname(os.path.abspath(__file__))
html = open(os.path.join(here, 'index.src.html'), encoding='utf-8').read()
for key, name in (('__LOGO__', 'logo.b64'), ('__FACE__', 'face.b64'), ('__LOGOS__', 'words.b64'), ('__WORDS__', 'words.json'), ('__ENV__', 'env.b64'), ('__EQ__', 'eq.b64')):
    assert html.count(key) == 1, key
    html = html.replace(key, open(os.path.join(here, name), encoding='utf-8').read().strip())
out = os.path.join(here, '..', 'public', 'index.html')
open(out, 'w', encoding='utf-8').write(html)
print('wrote public/index.html,', len(html), 'characters')
