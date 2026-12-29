# Phase 1 Specification: Anime Partner Matcher — 152-Character Canon Data & High-Aesthetic Portrait Pipeline

## Context & Goal
You are building the **character data & local image pipeline** for an Anime Partner Matching Web App (`动漫伴侣契合度测试`).
The web app will be accessed directly by mobile browsers in Mainland China **without VPN**, so **ALL character images and data MUST be downloaded and stored locally** inside `public/` — ZERO runtime hotlinking to external domains (`lain.bgm.tv`, `moegirl.org.cn`, etc.).

Python environment path on this Windows machine:
- Python executable: `E:\新建文件夹\python.exe` (Python 3.14.6, with `requests`, `bs4`, `PIL` / Pillow pre-installed)
- Node.js executable: `F:\node.exe` (Node v24.21.0)
- Hero UI image already staged at: `public/assets/katou-megumi-hero.jpg` (DO NOT overwrite or delete this file!)

---

## Strict Requirements for Phase 1

### 1. Target Character Roster: 152 Characters (~150名左右)
Create a Python pipeline (`scripts/roster_seed.py` + `scripts/scrape_characters.py` + `scripts/validate_dataset.py`) that builds `public/data/characters.json` and downloads crisp, high-aesthetic character portraits into `public/images/characters/<id>.jpg`.

- **Total count**: **150 to 156 characters** (target **152 characters**: **128 iconic female anime characters** + **24 iconic male anime characters**).
- **Selection criteria ("画风较好较为好看的" & high recognition)**:
  Prioritize characters from visually acclaimed anime with clean, attractive modern character designs (e.g., Kyoto Animation, CloverWorks, A-1 Pictures, ufotable, MAPPA, Wit Studio, CoMix Wave, Madhouse, Doga Kobo, Shaft, P.A. Works, White Fox, Bind).
  Must include (among the 152):
  - **路人女主的养成方法**: 加藤惠 (Katou Megumi - MUST be included!), 霞之丘诗羽, 泽村·斯宾塞·英梨梨
  - **葬送的芙莉莲**: 芙莉莲, 菲伦, 尤贝尔, 辛美尔 (男), 休塔尔克 (男)
  - **我的青春恋爱物语果然有问题**: 雪之下雪乃, 由比滨结衣, 一色伊吕波, 比企谷八幡 (男)
  - **青春猪头少年系列**: 樱岛麻衣, 牧之原翔子, 双叶理央, 古贺朋绘
  - **莉可丽丝 (Lycoris Recoil)**: 锦木千束, 井之上泷奈
  - **孤独摇滚!**: 后藤一里, 喜多郁代, 山田凉, 伊地知虹夏
  - **辉夜大小姐想让我告白**: 四宫辉夜, 早坂爱, 藤原千花, 伊井野弥子, 白银御行 (男), 石上优 (男)
  - **紫罗兰永恒花园**: 薇尔莉特·伊芙加登
  - **败犬女主太多了!**: 八奈见杏菜, 烧盐柠檬, 小鞠知花, 温水佳树 (男)
  - **无职转生**: 洛琪希·米格路迪亚, 希露菲叶特, 艾莉丝·伯雷亚斯·格雷拉特
  - **Re:从零开始的异世界生活**: 蕾姆, 爱蜜莉雅, 艾姬多娜, 碧翠丝
  - **刀剑神域**: 结城明日奈 (亚丝娜), 爱丽丝·滋贝鲁库, 朝田诗乃
  - **Fate系列 (UBW/HF/FGO)**: 远坂凛, 阿尔托莉雅·潘德拉贡, 间桐樱, 玛修·基列莱特, 贞德, 伊莉雅斯菲尔
  - **命运石之门**: 牧濑红莉栖, 椎名真由理
  - **冰菓**: 千反田爱瑠, 折木奉太郎 (男)
  - **药屋少女的呢喃**: 猫猫, 壬氏 (男)
  - **更衣人偶坠入爱河**: 喜多川海梦
  - **我心里危险的东西**: 山田杏奈
  - **擅长捉弄的高木同学**: 高木同学
  - **间谍过家家**: 约尔·福杰, 劳埃德·福杰 (男)
  - **约会大作战**: 时崎狂三, 夜刀神十香, 五河琴里
  - **五等分的新娘**: 中野一花, 中野二乃, 中野三玖, 中野四叶, 中野五月
  - **【我推的孩子】**: 星野爱, 有马加奈, 黑川茜
  - **86 -不存在的战区-**: 芙拉蒂蕾娜·米利杰 (蕾娜), 辛耶·诺赞 (男)
  - **吹响！上低音号 / 轻音少女 / 玉子市场 / 境界的彼方 / 中二病也要谈恋爱**: 黄前久美子, 高坂丽奈, 平泽唯, 秋山澪, 中野梓, 北白川玉子, 栗山未来, 小鸟游六花
  - **樱花庄的宠物女孩 / 龙与虎 / Angel Beats! / Charlotte / 可塑性记忆 / 末日时在做什么**: 椎名真白, 青山七海, 逢坂大河, 立华奏, 友利奈绪, 艾拉, 珂朵莉·诺塔·瑟尼欧里斯
  - **某科学的超电磁炮 / 魔法禁书目录**: 御坂美琴, 食蜂操祈, 白井黑子
  - **狼与香辛料 (重制版高清画风)**: 赫萝
  - **四月是你的谎言**: 宫园薰
  - **新海诚作品**: 宫水三叶, 天野阳菜, 岩户铃芽
  - **声之形 / 我想吃掉你的胰脏**: 西宫硝子, 山内樱良
  - **鬼灭之刃 / 咒术回战 / 电锯人 / 进击的巨人**: 蝴蝶忍, 甘露寺蜜璃, 灶门祢豆子, 玛奇玛, 蕾塞, 三笠·阿克曼, 五条悟 (男), 伏黑惠 (男), 利威尔 (男)
  - **新世纪福音战士新剧场版 / Code Geass / 罪恶王冠 / DARLING in the FRANXX / SSSS.GRIDMAN**: 式波·明日香·兰格雷, 绫波丽, C.C., 鲁路修 (男), 楪祈, 零二 (02), 宝多六花, 新条茜
  - **物语系列 / 魔法少女小圆 / 凉宫春日的忧郁**: 战场原黑仪, 忍野忍, 羽川翼, 晓美焰, 鹿目圆, 凉宫春日, 长门有希
  - **堀与宫村 / 青春之旅 / 蓝箱(青春之箱) / 胆大党**: 堀京子, 宫村伊澄 (男), 鹿野千夏, 蝶野雏, 绫濑桃
  - **BanG Dream! It's MyGO!!!!!**: 高松灯, 千早爱音, 长崎爽世, 椎名立希, 丰川祥子
  - **不时轻声地以俄语遮羞的邻座艾莉同学**: 艾莉莎·米哈伊罗夫纳·九条 (艾莉), 周防有希
  - **名侦探柯南 / 犬夜叉 / 元气少女缘结神 / 会长是女仆大人 / 夏目友人帐**: 灰原哀, 毛利兰, 怪盗基德 (男), 工藤新一 (男), 杀生丸 (男), 巴卫 (男), 碓冰拓海 (男), 夏目贵志 (男)
  - **埃罗芒阿老师 / 我的妹妹哪有这么可爱 / 干物妹小埋**: 和泉纱雾, 五更琉璃 (黑猫), 土间埋
  - **CLANNAD / 空之境界 / 月姬**: 古河渚, 坂上智代, 两仪式, 爱尔奎特·布伦史塔德
  - **葬送/其他高人气男主/男神补齐至24位左右**: e.g., 早川秋 (男), 洁世一/凪诚士郎 or 坂田银时 (男), 卫宫士郎 or 迪卢克/钟离? (**动漫角色为主**: Stick strictly to anime/light-novel/manga anime-adapted characters on Bangumi & Moegirlpedia, e.g., 坂田银时, 冈部伦太郎, 桐谷和人, 卫宫士郎, 轰焦冻 or 奇犽/酷拉皮卡 or 泷(立花泷), 草摩夹, 樱木花道/流川枫 — pick visually handsome, well-known anime male characters to reach ~24 male characters and ~128 female characters = **152 total**).

---

### 2. Scraping Real Data from Bangumi API & Moegirlpedia API
Do NOT fabricate character bios from thin air — scrape real metadata from **Bangumi (`https://api.bgm.tv`)** AND **Moegirlpedia (`https://zh.moegirl.org.cn/api.php`)**, caching raw responses in `data/raw_cache/` so re-runs are fast and idempotent.

1. **Bangumi Official API v0**:
   - Required Header: `User-Agent: AnimePartnerMatcher/1.0 (https://github.com/Itat0o)`
   - Search character: `POST https://api.bgm.tv/v0/search/characters?limit=5` with JSON `{"keyword": "<search_name>"}` (verify exact match using infobox `简体中文名` / `别名` / subject anime match so you NEVER pick a wrong homonym character!).
   - Character detail: `GET https://api.bgm.tv/v0/characters/{bgm_id}` -> extract `name` (JP), `infobox` (`简体中文名`, `性别`, `生日`, `身高`, `血型`, `别名`/`昵称`), `summary` (canon bio), `images.large`, `stat.collects`.
   - Character subjects: `GET https://api.bgm.tv/v0/characters/{bgm_id}/subjects` -> verify/extract primary anime title (`name_cn` or `name`).

2. **Moegirlpedia MediaWiki API (`https://zh.moegirl.org.cn/api.php`)**:
   - Required Header: `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36`
   - **IMPORTANT API NOTE**: Moegirlpedia disables `action=parse` and `list=search` for anonymous clients, and sometimes has slow TLS handshakes (~5-8s). Instead:
     - Use `action=opensearch&search=<角色名>&limit=5&format=json` (or `action=query&titles=<角色名>&prop=links&format=json` on disambiguation pages) to resolve disambiguated titles like `加藤惠(路人女主的养成方法)`.
     - Use `action=query&titles=<title>&prop=revisions|extracts|pageimages&rvprop=content&rvslots=main&rvsection=0&exintro=1&explaintext=1&piprop=thumbnail|original&pithumbsize=800&redirects=1&format=json` with `timeout=(4, 7)` and max 2 retries + thread pool concurrency (8-12 workers) + disk cache in `data/raw_cache/`. If Moegirlpedia times out for a few characters, gracefully fallback to Bangumi's scraped `summary`, `infobox`, and `images.large` combined with your canon moePoints/settings in `roster_seed.py` so the scraper completes within ~2-3 minutes reliably!
   - Parse wikitext infobox fields where available:
     - `萌点` (`|萌点=`): strip MediaWiki markup (`[[...|...]]`, `{{黑幕|...}}`, `{{...}}`, `<ref>...</ref>`, `<br>`), extracting clean Chinese moe tags (e.g., `["鲍伯头", "天然黑", "吐槽", "圣人", "人妻", "黑长直"]`)!
     - `声优` / `配音` (`cv`)
     - Character quotes (`{{quote|...}}` or `名言` / `台词`) if present in section 0.

3. **High-Aesthetic Portrait Selection & Local Optimization (`public/images/characters/<id>.jpg`)**:
   - Compare available image candidates:
     - Bangumi `images.large` (`https://lain.bgm.tv/pic/crt/l/...`)
     - Moegirlpedia `pageimages` (`thumbnail` at 800px or `original`, skipping SVGs/icons/logos)
   - Download candidate(s) with retry logic and inspect with `PIL.Image`:
     - Prefer clean character portraits with width >= 300px, portrait or balanced aspect ratio (`0.42 <= width/height <= 1.35`), and larger pixel clarity! (Bangumi `images.large` is usually a clean, curated official character portrait cropped around upper body/face; if Bangumi's image is tiny `< 240px` wide or missing, fallback to Moegirlpedia's 800px character illustration, or vice versa if Moegirlpedia has a much crisper portrait >= 400px while Bangumi is tiny!).
     - Convert RGBA/P images cleanly onto a soft warm white `#FFF9FB` background, resize proportionally if width > 640px (LANCZOS resampling, target max width 600px, max height 840px), and save as high-quality progressive JPEG (`quality=88, optimize=True`) at `public/images/characters/<id>.jpg`.
     - Verify every single saved `.jpg` exists, size > 8 KB, and `width >= 220` & `height >= 220`. If any character has a low-res/missing image, replace that character or fetch an alternate official key visual portrait so 100% of the 152 characters look crisp and attractive!

---

### 3. Canon-Grounded 10-Dimensional Personality Vector & Setting Attributes (CRITICAL!)
Requirement 4 strictly demands: **"指向的角色最终跟其设定有关，不脱离角色设定"**.
Every character in `public/data/characters.json` MUST have canon-accurate attributes grounded in their scraped Bangumi `summary` + Moegirlpedia `萌点` + verified anime lore:

Define **10 continuous dimensions** (`0.0` to `10.0`, 1 decimal place):
1. `warmth` (`温柔治愈度`: 10 = 春风般包容治愈如希露菲/由比滨结衣/辛美尔; 1 = 冰山毒舌/冷峻克制如雪之下雪乃/晓美焰/利威尔)
2. `energy` (`元气外向度`: 10 = 耀眼小太阳/社交达人如锦木千束/喜多川海梦/藤原千花; 1 = 极度社恐内敛/安静独处如后藤一里/长门有希/芙莉莲)
3. `directness` (`直球坦率度`: 10 = 爱恨分明直球出击如零二/喜多川海梦/山田杏奈; 1 = 极致傲娇口嫌体正直或害羞遮掩如远坂凛/御坂美琴/中野二乃/艾莉)
4. `dominance` (`主导可靠度`: 10 = 气场强大/可靠引导者/御姐骑士如玛奇玛/五条悟/劳埃德/阿尔托莉雅/霞之丘诗羽; 1 = 软萌受气包/激发保护欲如后藤一里/小鞠知花/和泉纱雾)
5. `intellect` (`智识理性度`: 10 = 天才头脑/冷静分析/腹黑谋略如牧濑红莉栖/四宫辉夜/猫猫/双叶理央/鲁路修; 2 = 纯真直觉派/天然呆吃货如夜刀神十香/八奈见杏菜/平泽唯)
6. `domestic` (`日常烟火度`: 10 = 校园日常/居家料理/平淡温馨如加藤惠/堀京子/高木同学/平泽唯; 1 = 史诗奇幻/生死战场/命运抗争如芙莉莲/阿尔托莉雅/蕾娜/三笠/C.C.)
7. `playfulness` (`戏谑捉弄度`: 10 = 腹黑小恶魔/冷面吐槽/捉弄高手如高木同学/时崎狂三/樱岛麻衣/加藤惠(冷面吐槽)/早坂爱/赫萝; 1 = 一本正经/端庄认真如薇尔莉特/阿尔托莉雅/菲伦)
8. `devotion` (`深情执念度`: 10 = 宿命级唯一深情/生死相随如晓美焰/蕾姆/三笠/由乃/星野爱/樱岛麻衣; 2 = 留白舒适/自在松弛/慢热淡然如芙莉莲/山田凉/折木奉太郎)
9. `mystery` (`反差神秘度`: 10 = 强烈身份或性格反差/神秘多面如约尔/早坂爱/黑川茜/时崎狂三/C.C.; 2 = 澄澈透明表里如一如伊地知虹夏/中野四叶/千反田爱瑠)
10. `passion` (`梦想热血度`: 10 = 极致艺术创作/舞台追梦/燃烧自我如宫园薰/有马加奈/泽村英梨梨/黄前久美子/喜多川海梦; 2 = 节能主义/安逸摸鱼如折木奉太郎/平泽唯/土间埋)

**IMPORTANT**: Do NOT assign random scores or naive keyword-only scores that misclassify characters!
Use a **hybrid canon calibration approach**:
- Explicitly author accurate canon dimension profiles & relationship archetypes for every character in `scripts/roster_seed.py` based on their actual anime canon personality, AND enrich/cross-check them with the scraped Bangumi `summary` and Moegirlpedia `萌点` tags!
- Ensure each character entry in `public/data/characters.json` contains:
  ```json
  {
    "id": "katou-megumi",
    "bgmId": 24094,
    "name": "加藤惠",
    "nameJp": "加藤 恵",
    "anime": "路人女主的养成方法",
    "gender": "female",
    "image": "images/characters/katou-megumi.jpg",
    "heroImage": "assets/katou-megumi-hero.jpg",
    "birthday": "9月23日",
    "height": "160cm",
    "cv": "安野希世乃",
    "archetype": "日常系圣人·平淡却不可替代的灵魂伴侣",
    "moePoints": ["鲍伯头", "圣人惠", "冷面吐槽", "天然黑", "人妻感", "日常系"],
    "canonTags": ["slice_of_life", "deadpan_tease", "gentle_anchor", "creative_partner", "low_drama", "gap_charm"],
    "dims": {
      "warmth": 8.2,
      "energy": 4.8,
      "directness": 6.5,
      "dominance": 5.8,
      "intellect": 7.2,
      "domestic": 9.6,
      "playfulness": 7.4,
      "devotion": 8.0,
      "mystery": 6.2,
      "passion": 6.8
    },
    "summary": "（来自Bangumi/萌娘百科清洗后的精炼角色设定简介，80~160字，准确客观）",
    "loveStyle": "（贴合原著设定的恋爱相处模式描述，60~110字：例如加藤惠看似存在感稀薄、语气平淡爱顺口吐槽你的宅气，却始终在混乱日常中做最稳的支点，陪你把不切实际的创想一步步变成现实）",
    "quote": "（贴合原著的角色代表性台词或语气独白）",
    "sourceUrls": {
      "bangumi": "https://bgm.tv/character/24094",
      "moegirl": "https://zh.moegirl.org.cn/加藤惠(路人女主的养成方法)"
    }
  }
  ```

---

### 4. Validation Script (`scripts/validate_dataset.py`)
Write and run `scripts/validate_dataset.py` using `E:\新建文件夹\python.exe` and DO NOT finish until ALL assertions pass:
1. Total characters in `public/data/characters.json` is between `150` and `158` (target `152`), with `>= 125` female and `>= 20` male characters.
2. Zero duplicate `id`, zero duplicate `bgmId`, zero duplicate `name`.
3. Every character has a valid local image file at `public/<image>` with file size `> 6000` bytes and `PIL` dimensions `width >= 220, height >= 220`.
4. Every character has non-empty `name`, `anime`, `summary` (>= 40 chars), `loveStyle` (>= 35 chars), `moePoints` (>= 3 tags), `canonTags` (>= 4 tags), `quote`, and all 10 `dims` within `[0.0, 10.0]`.
5. Diversity check on `dims`: check pairwise Euclidean distance across all 152 characters' 10-D vectors to verify no two characters have identical vectors and standard deviation across each of the 10 dimensions is `>= 1.8` (well-spread across personality space).
6. Print a comprehensive summary report of the scraped dataset upon completion.
