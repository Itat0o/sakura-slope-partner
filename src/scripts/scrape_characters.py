"""Build local portraits and JSON. Successful API responses survive interrupted runs."""
import concurrent.futures as futures
import hashlib
import io
import json
from pathlib import Path
import re
import threading
import time

from urllib.parse import unquote
from bs4 import BeautifulSoup
import requests
from PIL import Image, ImageOps
from roster_seed import DIGESTS, KEYWORDS, PINNED, ROSTER, WIKI_TRAITS, seeds

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'data/raw_cache'
PUBLIC = ROOT / 'public'
PORTRAITS = PUBLIC / 'images/characters'
for folder in (CACHE, PORTRAITS, PUBLIC / 'data'):
    folder.mkdir(exist_ok=True, parents=True)

BGM = 'https://api.bgm.tv/v0/'
MOE = 'https://zh.moegirl.org.cn/api.php'
UA = 'AnimePartnerMatcher/1.0 (https://github.com/Itat0o)'
BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
local = threading.local()
revisions_enabled = False


def fetch(key, url, *, params=None, body=None, binary=False):
    path = CACHE / (safe(key) + ('.img' if binary else '.json'))
    if path.exists():
        return path.read_bytes() if binary else json.loads(path.read_bytes())
    if not hasattr(local, 'session'):
        local.session = requests.Session()
    for attempt in range(3):
        try:
            r = local.session.request('POST' if body else 'GET', url, params=params,
                headers={'User-Agent': BROWSER if 'moegirl' in url else UA},
                json=body, timeout=(4, 7) if url == MOE else (6, 14))
            if r.status_code in (403, 404, 429):
                break
            r.raise_for_status()
            if binary:
                Image.open(io.BytesIO(r.content)).verify()
                result = r.content
            else:
                result = r.json()
                if isinstance(result, dict) and 'error' in result:
                    if result['error'].get('code') == 'action-notallowed':
                        path.write_bytes(r.content)
                        return result
                    raise ValueError(result['error'])
            temp = path.with_suffix(f'.{threading.get_ident()}.tmp')
            temp.write_bytes(r.content)
            temp.replace(path)
            return result
        except (requests.RequestException, OSError, ValueError, SyntaxError):
            time.sleep(.5 * (attempt + 1))
    print('Unavailable', key, flush=True)
    return None


def search(name):
    return (fetch('s_'+name, BGM+'search/characters?limit=5',
                  body={'keyword': name}) or {}).get('data', [])


def detail(i):
    return fetch(f'b{i}', BGM+f'characters/{i}')


def subjects(i):
    return fetch(f'a{i}', BGM+f'characters/{i}/subjects') or []


def pic(url):
    if url and not re.search(r'\.svg|logo|icon', url, re.I):
        return fetch(hashlib.sha256(url.encode()).hexdigest(), url, binary=True)


def safe(title):
    return re.sub(r'[<>:"/\\|?*]', '_', title)


def wiki(title):
    data = fetch('w_'+safe(title), MOE, params=dict(action='query',
        titles=title, prop='revisions|extracts|pageimages', rvprop='content',
        rvslots='main', rvsection=0, exintro=1, explaintext=1,
        piprop='thumbnail|original', pithumbsize=800, redirects=1, format='json'))
    return next(iter((data or {}).get('query', {}).get('pages', {}).values()), {})


def titles(name):
    return (fetch('t_'+name, MOE, params=dict(action='opensearch',
        search=name, limit=5, format='json')) or [None, []])[1]


def pool(fn, items):
    with futures.ThreadPoolExecutor(10) as executor:
        return list(executor.map(fn, items))



OVERRIDES = {'加藤惠':'加藤惠(路人女主的养成方法)', '贞德':'贞德(Fate)',
    '艾拉':'艾拉(可塑性记忆)', '零二':'02',
    '两仪式':'两仪式', '猫猫':'猫猫(药屋少女的呢喃)', 'C.C.':'C.C.(CODE GEASS)', '伊莉雅斯菲尔':'伊莉雅斯菲尔·冯·爱因兹贝伦'}


def resolve(name):
    candidates = titles(name)
    anime = ROSTER[name][0]
    title = OVERRIDES.get(name, next((t for t in candidates if t.startswith(name+'('+anime)), name))
    return title


def page(name):
    title = resolve(name)
    path = CACHE / (safe(title)+'.html')
    if not path.exists():
        try:
            r = requests.get('https://zh.moegirl.org.cn/'+title, headers={'User-Agent':BROWSER},timeout=(6,12))
            if r.status_code == 429:
                time.sleep(45)
            if not r.ok or 'wgPageName' not in r.text:
                return
            path.write_bytes(r.content)
        except requests.RequestException:
            return
    return BeautifulSoup(path.read_text('utf8'),'html.parser')


# Reviewed alternatives on the wiki. Filenames guard against changes in gallery order.
GALLERY = {'朝田诗乃':'31747997.jpg', '北白川玉子':'北白川玉子玉爱.png',
           '友利奈绪':'友利奈绪侧面正常.jpg', '晓美焰':'晓美焰_黑长直.png'}
OFFICIAL = {'零二':'https://darli-fra.jp/assets/img/common/character/character01/c_zerotwo_stand.png'}
PREFER_WIKI = set("""芙莉莲 尤贝尔 休塔尔克 山田杏奈 宫园薰 辛耶·诺赞 五河琴里 伊井野弥子 杀生丸 艾拉 菲伦 喜多郁代 山田凉 八奈见杏菜 小鞠知花 朝田诗乃 约尔·福杰
高坂丽奈 北白川玉子 栗山未来 小鸟游六花 青山七海 友利奈绪 宫水三叶 山内樱良
晓美焰 鹿目圆 丰川祥子 五更琉璃 土间埋 比企谷八幡 温水和彦 折木奉太郎 壬氏""".split())
# Fractional framing for off-centre illustrations, model sheets and cover art.
CROPS = {
    '芙莉莲': (.22,0,.83,.73), '尤贝尔': (.2,0,.58,.51),
    '休塔尔克': (.25,.15,.89,.87), '山田杏奈': (.12,0,.92,.56),
    '宫园薰': (.22,0,.91,.51), '辛耶·诺赞': (.02,.01,.98,.85),
    '五河琴里': (.22,0,.78,.61), '杀生丸': (.05,0,.73,1),
    '艾拉': (.08,.03,.92,.83), '石上优': (.21,0,.87,.46),
    '山田凉': (.12,0,.82,.65), '喜多郁代': (.14,0,.85,.65),
    '爱丽丝·滋贝鲁库': (.19,0,.82,.56), '白银御行': (.17,0,.82,.6),
    '菲伦': (.39, 0, .94, .76), '朝田诗乃': (.09, .09, .91, .88),
    '青山七海': (.25, 0, .83, .39), '壬氏': (.22, 0, .8, .68),
    '坂田银时': (.48, .025, .81, .35), '赫萝': (.12, 0, .83, .61),
    '小鸟游六花': (.15, 0, .9, .74), '折木奉太郎': (.368,.086,.78,.565)
}


def clean(text):
    text = re.sub(r'<ref\b[^>]*>.*?</ref>|<ref\b[^>]*/>', '', text, flags=re.S|re.I)
    text = re.sub(r'<br\s*/?>', '、', text, flags=re.I)
    for _ in range(4):
        text = re.sub(r'\[\[([^][]+)\]\]|\{\{([^{}]+)\}\}',
                      lambda m: (m[1] or m[2]).split('|')[-1] if m[1] or '|' in m[2] else '', text)
    return re.sub(r"<[^>]*>|'{2,}", '', text).strip()


def wiki_fields(data):
    rev = (data.get('revisions') or [{}])[0]
    raw = rev.get('slots', {}).get('main', {}).get('*', rev.get('*', ''))
    fields = {k:clean(v) for k,v in re.findall(
        r'(?m)^\s*\|\s*(萌点|声优|配音|名言|台词)\s*=\s*(.*)$',raw)}
    quote = re.search(r'(?i)\{\{quote\|([^|}]+)',raw)
    if quote:
        fields['名言'] = clean(quote[1])
    return fields


def wiki_info(name):
    title = resolve(name)
    info_path = CACHE / ('parsed_'+safe(title)+'.json')
    if info_path.exists():
        return json.loads(info_path.read_bytes())
    data = wiki(title) if revisions_enabled else {}
    fields = wiki_fields(data)
    urls = [data.get(k,{}).get('source') for k in ('thumbnail','original')]
    soup = page(name)
    canonical = 'https://zh.moegirl.org.cn/'+title
    if soup:
        link = soup.select_one('link[rel=canonical]')
        if link:
            canonical = unquote(link['href'])
        for label in ('萌点','声优','配音','名言','台词'):
            node = soup.find(string=re.compile(r'^\s*'+label+r'\s*$'))
            if not node:
                continue
            label_tag = node.parent
            if label_tag.name == 'span':
                label_tag = label_tag.parent
            value = label_tag.find_next_sibling()
            if value:
                for el in value.select('sup,del,s,style,script'):
                    el.decompose()
                fields.setdefault(label, value.get_text('、', strip=True, types=None))
        if name in GALLERY:
            for el in soup.select('img[src]'):
                if GALLERY[name] in unquote(el['src']):
                    urls.insert(0,el.get('srcset',el['src']).split(', ')[-1].split()[0])
                    break
        meta = soup.select_one('meta[property="og:image"]')
        if meta:
            urls.append(meta['content'])
    points = [s for s in re.split(r'[、,，/；\s]+',fields.get('萌点',''))
              if re.fullmatch(r'[\u4e00-\u9fff]{2,6}',s)]
    info = dict(url=canonical, points=points,
                cv=fields.get('声优') or fields.get('配音',''),
                quote=fields.get('名言') or fields.get('台词',''),
                images=list(dict.fromkeys(u for u in urls if u and
                    u.startswith('https://storage.moegirl.org.cn/'))))
    if soup or fields:
        info_path.write_text(json.dumps(info,ensure_ascii=False),'utf8')
    return info


def portrait(name, slug, bgm_url, info):
    choices = []
    for url in [bgm_url, *info['images'], OFFICIAL.get(name)]:
        raw = pic(url)
        if not raw:
            continue
        im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGBA')
        source = 'bangumi' if url == bgm_url else 'official' if url == OFFICIAL.get(name) else 'moegirl'
        preferred = ('official' if name in OFFICIAL else
                     'moegirl' if name in PREFER_WIKI else 'bangumi')
        if source == preferred:
            if name == '折木奉太郎':
                im = im.transpose(Image.Transpose.ROTATE_270)
            if name in CROPS:
                l,t,r,b = CROPS[name]
                im = im.crop((round(l*im.width),round(t*im.height),
                              round(r*im.width),round(b*im.height)))
        w,h = im.size
        if h > w*1.65:
            im = im.crop((0,0,w,int(w*1.4)))
        elif w > h*1.35:
            left = (w-h)//2
            im = im.crop((left,0,left+h,h))
        if min(im.size)<220:
            continue
        im.thumbnail((600,840),Image.Resampling.LANCZOS)
        bg = Image.new('RGB', im.size, '#FFF9FB')
        bg.paste(im,mask=im.getchannel('A'))
        buf = io.BytesIO()
        bg.save(buf,format='JPEG',quality=88,optimize=True,progressive=True)
        if buf.tell() <= 8192:
            continue
        score = min(im.size) + 500*(source == preferred) + 150*(im.width>=300)
        choices.append((score, source, url, buf.getvalue()))
        if source=='moegirl' and name in GALLERY and url==info['images'][0]:
            break
    if not choices:
        raise ValueError(f'No qualifying image for {name}')
    _,source,url,raw = max(choices,key=lambda x:x[0])
    (PORTRAITS/(slug+'.jpg')).write_bytes(raw)
    return source,url


def build(row):
    name = row['name']
    i,jp,anime_id = PINNED[name]
    hits = search(KEYWORDS.get(name,name))
    d = detail(i)
    anime = next((a for a in subjects(i) if a['type']==2 and a['id']==anime_id),None)
    if not (d and d['id']==i and d['name']==jp and anime and
            any(x['id']==i for x in hits) and d.get('gender') in (None,row['gender'])):
        raise ValueError(f'Check identity: {name} / {i}')
    box = {x['key']:x['value'] for x in d['infobox']}
    aliases = box.get('别名',[])
    aliases = [x['v'] for x in aliases if isinstance(x,dict) and x.get('v')] if isinstance(aliases,list) else [aliases]
    info = wiki_info(name)
    source,url = portrait(name,row['id'],(d.get('images') or {}).get('large'),info)
    row.update(bgmId=i, nameJp=jp, aliases=aliases, nameCnBgm=box.get('简体中文名',''),
               birthday=box.get('生日',''), height=box.get('身高',''),
               bloodType=box.get('血型',''), collects=d['stat']['collects'],
               subjectId=anime_id, subjectName=anime['name_cn'] or anime['name'],
               image='images/characters/'+row['id']+'.jpg', portraitSource=source,
               sourceUrls=dict(bangumi=f'https://bgm.tv/character/{i}',moegirl=info['url']))
    if i==24094:
        row['heroImage']='assets/katou-megumi-hero.jpg'
    row['summary']=f"{name}是《{row['anime']}》中的角色。"+DIGESTS[name]
    verified = [tag for tag in WIKI_TRAITS if tag in info['points']]
    row['moePoints'] = list(dict.fromkeys(row['moePoints'] + verified))[:6]
    row['cvSource'] = 'moegirl' if row['cv'] in info['cv'] else 'roster'
    evidence = dict(name=name, summary=d.get('summary',''), wikiTags=info['points'],
                    wikiCV=info['cv'], sourceImage=url, wikiQuote=info['quote'])
    return row,evidence


def main():
    global revisions_enabled
    # Probe once. Anonymous access can be disabled across the entire site.
    revisions_enabled=bool(wiki(resolve('加藤惠')).get('revisions'))
    rows,evidence=zip(*pool(build,seeds()))
    for path,items in [(CACHE/'evidence.json',evidence),(PUBLIC/'data/characters.json',rows)]:
        tmp=path.with_suffix('.tmp')
        tmp.write_text(json.dumps(items,ensure_ascii=False,indent=2)+'\n','utf8')
        tmp.replace(path)
    print('Built',len(rows),'characters. Wiki tags:',sum(bool(x['wikiTags']) for x in evidence))


if __name__ == '__main__':
    main()

