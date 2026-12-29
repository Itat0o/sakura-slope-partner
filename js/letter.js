'use strict';
const Letter = (() => {
  const {questions, tags} = typeof module === 'undefined' ? Quiz : require('./questions');

  function classifyVoice(c) {
    const t = new Set(c.canonTags || []);
    const m = (c.moePoints || []).join(' ');
    const d = c.dims || {};
    const id = c.id || '';

    if (c.gender === 'male') {
      if (['levi-ackerman','sesshomaru','shinei-nouzen'].includes(id) || (t.has('cool_beauty') && d.warmth <= 4.5))
        return 'male_stoic';
      if (['oreki-houtarou','hikigaya-hachiman','nukumizu-kazuhiko','ishigami-yu','sakata-gintoki'].includes(id) || (t.has('deadpan_tease') && d.energy <= 5.5))
        return 'male_lazy_sharp';
      if (['gojo-satoru','kaitou-kid','usui-takumi','jinshi','tomoe','lelouch'].includes(id) || (t.has('playful') && d.dominance >= 7))
        return 'male_charismatic';
      if (['loid-forger','shirogane-miyuki','kudo-shinichi','hayakawa-aki','fushiguro-megumi'].includes(id) || (t.has('intellectual') && d.dominance >= 6.5))
        return 'male_reliable';
      return 'male_gentle';
    }

    if (['frieren','cc','holo','oshino-shinobu','echidna','akemi-homura'].includes(id) || (t.has('heavy_fate') && t.has('mysterious') && d.domestic <= 4.5))
      return 'eternal_traveler';
    if (t.has('tsundere') || /傲娇/.test(m) || (d.directness <= 3.2 && d.warmth <= 5.5))
      return 'classic_tsundere';
    if (['katou-megumi','sakurajima-mai','takarada-rikka','haibara-ai','maomao','tomori-nao','yamada-ryo','suou-yuki'].includes(id) || (t.has('deadpan_tease') && d.energy <= 6.2))
      return 'deadpan_anchor';
    if (['kasumigaoka-utaha','tokisaki-kurumi','takagi','hayasaka-ai','isshiki-iroha','kocho-shinobu','shokuhou-misaki','makima','reze','ubel','hoshino-ai'].includes(id) || (t.has('playful') && d.dominance >= 6.5))
      return 'teasing_enchantress';
    if (t.has('shy') || ['gotoh-hitori','komari-chika','izumi-sagiri','takamatsu-tomori','nishimiya-shoko','shiina-mashiro','akiyama-mio','nakano-miku'].includes(id) || (d.energy <= 3.5 && d.directness <= 4.2))
      return 'shy_creator';
    if (t.has('cool_beauty') || ['yukinoshita-yukino','violet-evergarden','ryougi-shiki','tachibana-kanade','nagato-yuki','ayanami-rei','inoue-takina','kousaka-reina','togawa-sakiko','mikasa-ackerman'].includes(id) || (d.warmth <= 4.6 && d.intellect >= 7.5))
      return 'cool_sincere';
    if (t.has('genki_sunshine') || (d.energy >= 8.0 && d.directness >= 7.0))
      return 'sunshine_direct';
    if (['artoria-pendragon','jeanne-darc','alice-zuberg','vladilena-milize','mash-kyrielight','makise-kurisu','shinomiya-kaguya','arima-kana','kurokawa-akane','oumae-kumiko'].includes(id) || (t.has('battle_partner') && d.dominance >= 6.5))
      return 'noble_knight';
    return 'gentle_hearth';
  }

  function pickMemories(c, ideal) {
    const cTags = new Set(c.canonTags || []);
    const scored = questions.map((q, idx) => {
      const opt = ideal.picks[idx];
      const isStar = (ideal.starred || []).includes(idx);
      const overlap = opt.preferTags.filter(t => cTags.has(t)).length;
      return {idx, q, opt, isStar, score: (isStar ? 10 : 0) + overlap * 3 + (idx === 0 || idx === 5 || idx === 15 || idx === 24 ? 0.5 : 0)};
    }).sort((a,b) => b.score - a.score);
    const first = scored[0];
    const second = scored.find(x => x.idx !== first.idx && Math.floor(x.idx/5) !== Math.floor(first.idx/5)) || scored[1];
    return [first, second];
  }

  const voiceTemplates = {
    deadpan_anchor: {
      styleName: '平淡冷面 · 日常支点语态',
      salutation: nick => nick ? `致 ${nick}：` : '致 总是想太多的你：',
      open: (c, trait) => `突然提笔写信这种事，老实说有点不像我的作风。平时大家提到我，大抵会想起「${trait}」或者${c.archetype}之类的印象；不过既然收到了你这份签文，总觉得还是该认真回你几句，免得你又在心里独自脑补些奇怪的结论。`,
      bridge: (m1, m2) => `翻看你的选择时，我稍微停了一下。得知你${m1}，又发觉你${m2}——怎么说呢，既没有那种让人应付不来的戏剧化要求，又意外地把重点放在了很让人安心的地方。嘴上虽然想顺口吐槽你两句，但心里其实觉得「如果是这个人的话，步调应该刚刚好」。`,
      close: (c, persona) => `有人说你是「${persona}」，在我看来倒是挺准的。${c.loveStyle}往后的日子不用刻意准备什么隆重的台词，像平时一样并肩走过坡道就好。`
    },
    classic_tsundere: {
      styleName: '傲娇逞强 · 口嫌体直语态',
      salutation: nick => nick ? `给 ${nick}（不许笑着看）：` : '给 那个让人操心的家伙：',
      open: (c, trait) => `先说清楚，写这封信可不是因为闲着没事或者特意想讨你开心！只是看你做完了整整二十五道题，万一没人给你个准话，你肯定又要笨手笨脚地胡思乱想了……作为常被旁人贴上「${trait}」标签的人，我只是尽一点点搭档的礼貌而已，别自作多情。`,
      bridge: (m1, m2) => `不过……刚才顺便瞄了一眼你的答案。看你${m1}，居然还${m2}——哼，品味勉强还不赖嘛。换作别人我才懒得理会这些细节，但既然你都这么坦白地交底了，我、我也不是不能稍微迁就一下你的节奏。`,
      close: (c, persona) => `像你这种「${persona}」，身边要是没我盯着点果然还是让人不放心。${c.loveStyle}总之，以后不许随便移开视线——听明白没有？`
    },
    cool_sincere: {
      styleName: '清冷克制 · 郑重真物语态',
      salutation: nick => nick ? `致 ${nick}：` : '致 屏幕彼端的你：',
      open: (c, trait) => `我并不擅长用轻巧华丽的辞藻去修饰心意。比起勉强迎合气氛的客套，我向来只愿意把时间留给经得起推敲的真物。或许在外人眼里，带着「${trait}」印象的我显得有些难以接近，但在落笔写下这行字时，我的心情很平静，也很认真。`,
      bridge: (m1, m2) => `在你的二十五次选择里，有两处让我印象很深：一是你${m1}；二是你${m2}。没有浮躁的试探，也没有流于表面的敷衍，正是这份难得的清醒与温柔，让我确认我们望向的是同一个方向。`,
      close: (c, persona) => `身为「${persona}」的你，不必在我面前勉强改变什么。${c.loveStyle}若你愿意，接下来的路，请允许我以同等的郑重与你同行。`
    },
    eternal_traveler: {
      styleName: '漫长岁月 · 淡然旅伴语态',
      salutation: nick => nick ? `致 旅途上相遇的${nick}：` : '致 短暂又漫长的旅伴：',
      open: (c, trait) => `在过去很长的一段岁月里，我曾以为季节更替与人海擦肩不过是转瞬即逝的风景。人们常把「${trait}」与《${c.anime}》里的漫长故事连在一起，可真正让我停下脚步的，反而是那些当时没来得及细想的微小瞬间。`,
      bridge: (m1, m2) => `读到你的答卷时，我忽然想起了许多温暖的画面——比如你${m1}，又比如你${m2}。原来让人记住一段旅途的从来不是宏大的魔法或勋章，而是身边那个人看待世界的方式。`,
      close: (c, persona) => `遇到像你这样的「${persona}」，连原本显得单调的时间也变得让人期待起来。${c.loveStyle}不着急赶路的话，就陪我再多绕几段弯路吧。`
    },
    sunshine_direct: {
      styleName: '元气直球 · 明朗暖阳语态',
      salutation: nick => nick ? `嘿，${nick}！亲启：` : '嘿，终于抓到你啦！',
      open: (c, trait) => `叮咚！拆开信封有没有吓一跳？一看到我们的契合报告弹出来，我就忍不住马上抓起笔给你写信啦！大家都说我是「${trait}」那一派的行动家，喜欢的事情当然要第一时间、清清楚楚地告诉当事人才行嘛！`,
      bridge: (m1, m2) => `我刚刚超认真地把你的选择从头看到尾哦！特别是看到你${m1}，还有你${m2}的时候，我差点直接在桌边拍手喊出「太懂我了吧」！和合拍的人在同一个频道上，果然光是想想就会让人笑出声来。`,
      close: (c, persona) => `你这个「${persona}」，以后可就不许一个人闷着啦！${c.loveStyle}不管明天是晴天还是下雨，拉钩，我们一起去把日子过得闪闪发光吧！`
    },
    shy_creator: {
      styleName: '害羞慢热 · 细腻纸笔语态',
      salutation: nick => nick ? `致……${nick}：` : '致 愿意读完这封信的你：',
      open: (c, trait) => `那个……其实光是把你的名字写在信纸第一行，我就已经重写了第三张草稿纸了。当面说话的时候我总是容易卡壳，就像大家熟悉的「${trait}」那样不太会活跃气氛……但如果是写在信里的话，我想鼓起勇气把心里的话讲完整。`,
      bridge: (m1, m2) => `偷偷核对我们的答案时，我的心跳一直很快。看到你${m1}，而且同样${m2}……那一瞬间就好像在安静的角落里，终于有人听懂了我没能弹完的那半段旋律，悄悄松了一大口气。`,
      close: (c, persona) => `还好遇见的是你这样温柔的「${persona}」。${c.loveStyle}如果下次见面我又紧张得说不出话，请稍微多等我五秒钟……我一定在努力回应你了。`
    },
    teasing_enchantress: {
      styleName: '戏谑小恶魔 · 温柔卸防语态',
      salutation: nick => nick ? `亲爱的 ${nick}：` : '致 正在偷偷脸红的某人：',
      open: (c, trait) => `猜猜看，在你点开火漆印章的这一秒，我有没有猜中你脸上的表情呢？平时总被人用「${trait}」或者爱捉弄人来形容，要是信写得太一本正经，你大概反而要怀疑是不是寄错人了吧。`,
      bridge: (m1, m2) => `不过呀，开玩笑归开玩笑，你的答卷我可是逐字读完了。知道你${m1}，甚至在心底${m2}——平时明明挺克制的人，偏偏在这些地方露出这么诚实可爱的一面，实在很难让人不把目光停在你身上呢。`,
      close: (c, persona) => `不逗你了。能遇上你这样的「${persona}」，对我而言也是很珍贵的意外。${c.loveStyle}这一页的后续，我就留着等你亲自来写了哦。`
    },
    noble_knight: {
      styleName: '凛然笃定 · 并肩理想语态',
      salutation: nick => nick ? `致 值得托付后背的${nick}：` : '致 并肩同行的搭档：',
      open: (c, trait) => `请原谅我用这样略显郑重的书信方式与你交谈。无论是《${c.anime}》里的重任还是平日里被称为「${trait}」的坚持，我习惯了凡事全力以赴——对待被签文指引而来的你，自然也不会有半分敷衍。`,
      bridge: (m1, m2) => `之所以确信我们会是极佳的搭档，是因为看见你在问卷里${m1}，并且${m2}。既有守护重要之物的温度，又不失面对风浪时的主见，这样的灵魂无论在哪里都格外耀眼。`,
      close: (c, persona) => `身为「${persona}」的你，无需独自扛下所有疲惫。${c.loveStyle}从今往后，无论前方是寻常街巷还是未知舞台，我的剑与心意都会站在你身侧。`
    },
    gentle_hearth: {
      styleName: '温柔治愈 · 烟火守护语态',
      salutation: nick => nick ? `致 挂念着的${nick}：` : '致 温柔走近的你：',
      open: (c, trait) => `展信安好。写这封信的时候，窗外的风正好吹落了几瓣樱花，让人忍不住想问问你今天累不累、有没有好好按时吃饭。大家总说我身上有「${trait}」的影子，其实我只是在面对在乎的人时，总想把力所能及的温暖都留给对方。`,
      bridge: (m1, m2) => `读着你的选择，心里像喝了一口温热的甜汤一样软软的。知道你${m1}，也懂得你${m2}——原来我们所期盼的幸福如此相像，从来不需要多么喧嚣的排场，只要灯亮着、人在身边就足够安心。`,
      close: (c, persona) => `总是细心体谅他人的「${persona}」，在我这里请尽管卸下坚强、偶尔任性一点吧。${c.loveStyle}无论多晚回来，我都会替你留着一盏暖灯。`
    },
    male_gentle: {
      styleName: '春风少年 · 温柔笃定语态',
      salutation: nick => nick ? `致 ${nick}：` : '致 一直在寻找的你：',
      open: (c, trait) => `你好。提起笔的时候，总觉得这封信好像在心里已经酝酿了很久。身边的人偶尔会用「${trait}」来形容我，但对我来说，所谓的温柔并不是对谁都一样，而是想把最耐心的那一部分妥帖地留给真正重要的人。`,
      bridge: (m1, m2) => `读完你的二十五道回答，我更加确信了这一点。看到你${m1}，又留意到你${m2}——每一个细微的选择都像一块拼图，让我清楚地看见了你眼里的温柔与坚持。`,
      close: (c, persona) => `哪怕像你这样的「${persona}」习惯了懂事与克制，在我身边也可以安心慢下来。${c.loveStyle}以后的每个季节，只要你回头，我都在触手可及的地方。`
    },
    male_reliable: {
      styleName: '沉稳周全 · 专属守护语态',
      salutation: nick => nick ? `致 ${nick}：` : '致 最特别的搭档：',
      open: (c, trait) => `抱歉在忙碌的间隙用一封信打扰你。平日里因为「${trait}」的习惯，我总是把日程与计划排得滴水不漏，很少写这样私人的文字；但在看完我们的契合报告后，我觉得有些心意必须亲自向你说明。`,
      bridge: (m1, m2) => `你在问卷中展现出的分寸感让我很触动——尤其是你${m1}，以及你${m2}。在充满变数的日常里，能遇到一位无需多言便能理解彼此底线与温度的人，比任何完美的计划都更难得。`,
      close: (c, persona) => `作为「${persona}」，你已经做得足够好了。${c.loveStyle}麻烦的善后与规划尽管交给我，你只需要去享受让你开心的日常就好。`
    },
    male_lazy_sharp: {
      styleName: '节能冷幽默 · 关键靠谱语态',
      salutation: nick => nick ? `${nick}，展信好：` : '致 难得合拍的某人：',
      open: (c, trait) => `老实说，写情书这种消耗热量的事，原本实在不在我这种「${trait}」人士的日常计划表里。不过既然二十五道题算出来偏偏是你，要是什么都不表示一下，反倒显得我太不近人情了。`,
      bridge: (m1, m2) => `本来只是随便翻翻你的选项，结果看到你${m1}，后面居然还${m2}……该怎么说呢，既不强迫别人配合出演热血青春剧，又在该认真的时候意外地很懂行。和这样的人待在一起，哪怕什么话都不说也不会觉得累。`,
      close: (c, persona) => `虽然我算不上什么浪漫模范，但遇到你这样的「${persona}」，稍微破例多花点心思倒也不坏。${c.loveStyle}明天午休要是有空，顺路一起走吧。`
    },
    male_charismatic: {
      styleName: '自信戏谑 · 王牌偏爱语态',
      salutation: nick => nick ? `致 我一眼挑中的${nick}：` : '致 眼光很准的你：',
      open: (c, trait) => `怎么样，抽到我的名字是不是还挺惊喜的？毕竟像我这样兼具「${trait}」与实力的人选可不多见——开个玩笑。不过在看清你的回答之后，先心动的人说不定还真是我这边。`,
      bridge: (m1, m2) => `你那些小习惯其实挺好懂的：明明${m1}，偏偏又${m2}。看着平静克制，骨子里却藏着相当迷人的倔强与真诚，这种反差可太犯规了。`,
      close: (c, persona) => `既然你这位「${persona}」都已经走到我面前了，我当然不会把你让给别人。${c.loveStyle}天塌下来有我顶着，你只管笑着站我旁边就够了。`
    },
    male_stoic: {
      styleName: '冷峻简练 · 重诺守护语态',
      salutation: nick => nick ? `${nick}：` : '致 你：',
      open: (c, trait) => `我不擅长写讨巧的客套话。外人提及我时多半只看见「${trait}」或战场与风雪里的冷硬，但既然你认真走完了这二十五步，我便用最直白的话回应你。`,
      bridge: (m1, m2) => `我记住了你的两件事：你${m1}；还有，你${m2}。在嘈杂无常的世道里，能守住这份纯粹心意的人并不多。我不讨厌你的步调——不如说，待在你身边时，紧绷的神经难得能真正放松下来。`,
      close: (c, persona) => `你是「${persona}」，不必勉强自己变得坚硬。${c.loveStyle}我答应过的事不会更改——不管走多远，平安回来见我。`
    }
  };

  function toFirstPerson(loveStyle, c) {
    const p = c.gender === 'male' ? '他' : '她';
    return String(loveStyle || '')
      .replaceAll(p, '我')
      .replaceAll('你们', '我们')
      .replaceAll(c.name, '我');
  }

  function pickTrait(c, voiceKey, result) {
    const pts = c.moePoints || [];
    if (voiceKey === 'classic_tsundere') {
      return pts.find(m => /傲娇|双马尾|大小姐|优等生|毒舌/.test(m)) || pts[0] || c.archetype;
    }
    return pts.find(m => !['温柔','妹妹','姐姐'].includes(m)) || pts[0] || (result.points && result.points[0]) || c.archetype;
  }

  function compose(result, ideal, rawNick='') {
    const c = result.c;
    const nick = String(rawNick || '').trim().slice(0, 12);
    const voiceKey = classifyVoice(c);
    const tpl = voiceTemplates[voiceKey] || voiceTemplates.gentle_hearth;
    const [m1, m2] = pickMemories(c, ideal);
    const trait = pickTrait(c, voiceKey, result);
    const personaTitle = ideal.persona ? ideal.persona.title : '澄澈真诚的坡道旅人';
    const firstPersonStyle = toFirstPerson(c.loveStyle, c);

    const cue1 = m1.opt.cue + (m1.isStar ? '（我留意到这道题被你标上了最在意的记号）' : '');
    const cue2 = m2.opt.cue + (m2.isStar ? '（这也是你格外看重的心意吧）' : '');

    const paragraphs = [
      tpl.open(c, trait),
      tpl.bridge(cue1, cue2),
      tpl.close({...c, loveStyle: firstPersonStyle}, personaTitle)
    ];

    const ps = c.quote ? `P.S. 就像那天想对你说的一样——“${c.quote}”` : '';
    const signOff = `${c.name}`;
    const stamp = `四月吉日 · 写于《${c.anime}》与樱花交汇处`;

    return {
      voiceKey,
      styleName: tpl.styleName,
      salutation: tpl.salutation(nick),
      paragraphs,
      ps,
      signOff,
      stamp,
      referencedQuestions: [m1.idx + 1, m2.idx + 1],
      fullText: `${tpl.salutation(nick)}\n\n${paragraphs.join('\n\n')}${ps ? '\n\n' + ps : ''}\n\n—— ${signOff}\n${stamp}`
    };
  }

  function seasons(result, ideal) {
    const c = result.c, d = c.dims, t = new Set(c.canonTags);
    const spring = d.directness >= 7
      ? `${c.name}不会让初遇停留在尴尬的试探里，往往用一个直白自然的邀约或玩笑迅速拉近距离，让你原本紧绷的防备不知不觉松弛下来。`
      : t.has('tsundere')
      ? `起初${c.name}多半会维持一点嘴硬或矜持的距离感，却总在你没注意的角落提前替你备好需要的东西，破冰藏在口是心非的细节里。`
      : `${c.name}习惯用安静不打扰的方式靠近你，从一次顺路的同行或共同打磨的小事开始，在舒服的沉默里建立起最初的默契。`;

    const summer = d.playfulness >= 7
      ? `熟悉之后，两人之间会多出许多只有彼此懂的冷幽默与小捉弄；在旁人面前不动声色，私下交换眼神时却满是偏爱。`
      : d.warmth >= 7.5
      ? `升温的过程像晒透阳光的午后，${c.name}会记住你随口提过的口味与习惯，用日复一日温和坚定的照顾让你确认自己正被珍视。`
      : `暧昧期的心动往往发生在深夜并肩专注或独处交谈的时刻，不靠密集的情话轰炸，却在某个眼神交汇的瞬间彻底笃定心意。`;

    const autumn = d.intellect >= 7.5
      ? `遇到分歧或现实低谷时，${c.name}不会用情绪绑架你，而是冷静帮你将混乱的难题拆解清楚，既给足你独立空间，又稳稳替你托底。`
      : t.has('battle_partner') || d.dominance >= 7
      ? `真正撞上风浪与挫折的时刻，${c.name}反而是最可靠的行动派——不多说漂亮话，直接站在你身侧陪你一起把难关扛过去。`
      : `哪怕偶尔产生小别扭，只要给彼此一点台阶与坦诚沟通的夜晚，${c.name}很快就会心软下来，用笨拙却真诚的举动修复温度。`;

    const winter = d.domestic >= 7.5
      ? `步入长久关系后，你们会把平凡的三餐四季过得极有滋味——下班路上的顺手买菜、雨天窝着看番，越久越觉得离不开彼此。`
      : `岁月拉长之后，你们依然像最合拍的旅伴与知己，既共享同一个温暖的归处，也永远支持对方去奔赴更辽阔的舞台与远方。`;

    return [
      {season:'🌸 初识 · 破冰瞬间', text:spring},
      {season:'🎐 升温 · 暧昧讯号', text:summer},
      {season:'🍁 磨合 · 低谷支撑', text:autumn},
      {season:'❄️ 笃定 · 长久日常', text:winter}
    ];
  }

  function guide(result) {
    const c = result.c, d = c.dims, t = new Set(c.canonTags);
    const dos = [];
    const donts = [];

    if (t.has('tsundere')) {
      dos.push('看穿 TA 嘴硬背后的关心时，顺着台阶温柔收下好意，别当众拆穿让 TA 下不来台。');
      donts.push('把 TA 口头上的逞强当成冷漠而赌气疏远，这会让 TA 陷入笨拙的内耗。');
    }
    if (t.has('creative_partner') || d.passion >= 7.5) {
      dos.push('认真倾听 TA 正在投入的作品或目标，给出具体走心的反馈远比敷衍夸奖更能打动 TA。');
    }
    if (t.has('deadpan_tease') || t.has('playful')) {
      dos.push('接住 TA 一本正经的冷幽默与小调侃，轻松有趣的互怼是你们最好的升温催化剂。');
    }
    if (t.has('homemaker') || d.domestic >= 8) {
      dos.push('珍惜一起做饭、逛超市与布置小空间的日常仪式感，记得对 TA 的细心照料说声谢谢。');
    }
    if (t.has('introvert') || t.has('shy') || d.energy <= 4.5) {
      dos.push('给足安静独处与慢热表达的耐心，等 TA 准备好开口时做最温柔的倾听者。');
      donts.push('在人多嘈杂的场合强迫 TA 即兴表态，或用过于密集的社交消耗 TA 的电量。');
    }
    if (t.has('independent') || t.has('cool_beauty') || d.intellect >= 8) {
      dos.push('遇到重要决定时坚持有商有量的对等沟通，尊重彼此独立的判断与精神空间。');
      donts.push('打着“为你好”的旗号替 TA 包办决定，或用毫无逻辑的情绪试探去消耗信任。');
    }
    if (dos.length < 3) {
      dos.push(`多留意《${c.anime}》里 TA 最珍视的信念与小习惯，在平淡日子里给出坚定的双向偏爱。`);
    }
    if (dos.length < 3) {
      dos.push('有心事与疲惫时坦率向 TA 敞开心扉，被你信赖与需要会让 TA 格外有安全感。');
    }
    if (dos.length < 3) {
      dos.push('在重要纪念日或换季时留一份不张扬却用心的惊喜，把并肩走过的点滴妥帖收好。');
    }
    if (donts.length < 2) {
      donts.push('长时间的冷暴力、敷衍失联，或将 TA 默默付出的体贴视作理所当然。');
    }
    if (donts.length < 2) {
      donts.push('在关键选择上含糊其辞、摇摆不定，缺乏真诚坦率的正面回应。');
    }

    return {dos: dos.slice(0,3), donts: donts.slice(0,2)};
  }

  return {classifyVoice, compose, seasons, guide};
})();
if (typeof module !== 'undefined') module.exports = Letter;
