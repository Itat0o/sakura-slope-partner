"""Validate the release offline. Fail even when run under python -O."""
from collections import Counter
from hashlib import sha256
from itertools import combinations
import json
import math
from pathlib import Path
from statistics import pstdev

from PIL import Image
from roster_seed import DIMENSIONS, PINNED, ROSTER

PUBLIC = Path(__file__).resolve().parents[1] / 'public'


def validate(rows):
    errors = []

    def check(ok, message):
        if not ok:
            errors.append(message)

    count = len(rows)
    genders = Counter(r.get('gender') for r in rows)
    check(150 <= count <= 158 and count == 152, 'expected 152 characters')
    check(genders['female'] >= 125 and genders['male'] >= 20, 'gender counts')
    check({r.get('name') for r in rows} == set(ROSTER), 'required roster')
    for key in ('id','bgmId','name','image','quote','loveStyle'):
        check(len(set(r.get(key) for r in rows)) == count, 'duplicate '+key)
    vectors, widths, heights, sizes, hashes = [], [], [], [], set()
    for r in rows:
        name = r.get('name','?')
        for key in ('name','id','anime','quote','nameJp','archetype','cv'):
            check(isinstance(r.get(key),str) and r[key].strip(), f'{name}: {key}')
        check((r.get('anime'),r.get('gender')) == ROSTER.get(name), f'{name}: roster')
        check((r.get('bgmId'),r.get('nameJp'),r.get('subjectId')) == PINNED.get(name),
              f'{name}: identity')
        for key,low,high in [('summary',80,160),('loveStyle',60,110)]:
            length = len((r.get(key) or '').strip())
            check(low <= length <= high, f'{name}: {key} length {length}')
        for key,n in [('moePoints',3),('canonTags',4)]:
            tags = r.get(key)
            check(isinstance(tags,list) and len(set(tags))>=n and
                  all(isinstance(t,str) and t.strip() for t in tags), f'{name}: {key}')
        dims = r.get('dims') or {}
        if set(dims)==set(DIMENSIONS) and all(type(x) in (int,float) and
                0<=x<=10 and round(x,1)==x for x in dims.values()):
            vectors.append((name,[dims[k] for k in DIMENSIONS]))
        else:
            errors.append(name+': dimensions')
        path = PUBLIC / 'images' / 'characters' / (str(r.get('id'))+'.jpg')
        if path.parent != PUBLIC/'images/characters' or r.get('image') != path.relative_to(PUBLIC).as_posix():
            errors.append(name+': local path')
            continue
        try:
            size = path.stat().st_size
            with Image.open(path) as im:
                im.load()
                w,h = im.size
                check(im.format=='JPEG' and im.mode=='RGB' and im.info.get('progressive'),
                      name+': JPEG format')
                check(220<=w<=600 and 220<=h<=840 and .42<=w/h<=1.35 and size>8192,
                      f'{name}: {w}x{h} {size} bytes')
                widths.append(w)
                heights.append(h)
                sizes.append(size)
                hashes.add(sha256(path.read_bytes()).digest())
        except OSError as exc:
            errors.append(f'{name}: {exc}')
    check(len(hashes)==count,'duplicate or missing portraits')
    check({p.name for p in (PUBLIC/'images/characters').glob('*.jpg')} ==
          {str(r.get('id'))+'.jpg' for r in rows},'portrait folder mismatch')
    hero = 'assets/katou-megumi-hero.jpg'
    check((PUBLIC/hero).is_file() and any(r.get('id')=='katou-megumi' and
          r.get('heroImage')==hero for r in rows),'hero image')
    print(f'{count} characters | {dict(genders)} | {len(set(r.get("anime") for r in rows))} titles')
    print('Portrait sources',dict(Counter(r.get('portraitSource') for r in rows)))
    if sizes:
        print(f'{len(hashes)} unique JPEGs | width {min(widths)}–{max(widths)} | '
              f'height {min(heights)}–{max(heights)} | min {min(sizes)} bytes | {sum(sizes)/1048576:.2f} MiB')
    if len(vectors)>1:
        nearest = min((math.dist(a,b),x,y) for (x,a),(y,b) in combinations(vectors,2))
        check(nearest[0]>0,'identical vectors')
        print(f'{math.comb(len(vectors),2)} pairs | closest {nearest[1]} / {nearest[2]} = {nearest[0]:.3f}')
        for i,key in enumerate(DIMENSIONS):
            sd = pstdev(v[i] for _,v in vectors)
            print(f'{key:14s} SD {sd:.3f}')
            check(sd>=1.8,key+' SD below 1.8')
    if errors:
        raise SystemExit('\n'.join(errors))
    print('PASS 100% | all dataset checks passed')


if __name__=='__main__':
    validate(json.loads((PUBLIC/'data/characters.json').read_text('utf8')))

