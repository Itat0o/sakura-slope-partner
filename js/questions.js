'use strict';
const Quiz = (() => {
  const chapters = [
    '气质偏好与性格底色',
    '日常习惯与生活节奏',
    '情绪支持与摩擦处理',
    '恋爱距离与亲密表达',
    '世界观舞台与理想关系'
  ];
  const dimensions = 'warmth energy directness dominance intellect domestic playfulness devotion mystery passion'.split(' ');
  const labels = '温柔 元气 坦率 主导 智识 居家 趣味 深情 神秘 热忱'.split(' ');
  const selfTypes = {
    hearth:'烟火筑巢', creator:'追梦共创', rational:'清醒智识',
    listener:'温柔守望', spark:'直球破冰', wanderer:'浪漫探索'
  };
  const tags = {
    gap_charm:'反差萌', slice_of_life:'日常陪伴', protective:'守护欲', devoted:'专一深情',
    passionate:'炽热初心', battle_partner:'并肩作战', heavy_fate:'宿命羁绊', creative_partner:'创作搭档',
    intellectual:'理性才智', mysterious:'神秘感', playful:'俏皮捉弄', leader:'引领者',
    quiet_support:'默默支持', introvert:'内向独处', gentle_healer:'温柔治愈', genki_sunshine:'元气阳光',
    tsundere:'傲娇', slow_burn:'慢热', homemaker:'居家能手', straightforward:'坦率直球',
    independent:'独立自主', cool_beauty:'清冷气质', deadpan_tease:'冷面吐槽', shy:'害羞', adventurous:'冒险精神', low_drama:'平稳安心'
  };

  // shifts order: warmth energy directness dominance intellect domestic playfulness devotion mystery passion
  function o(text, shifts, prefer, avoid='', self='listener', cue='') {
    const dimWeights = {}, importance = {};
    shifts.split(' ').forEach((v,i) => {
      if (+v) {
        dimWeights[dimensions[i]] = +v;
        importance[dimensions[i]] = Math.abs(+v);
      }
    });
    return {
      text,
      dimWeights,
      importance,
      preferTags: prefer ? prefer.split(' ') : [],
      avoidTags: avoid ? avoid.split(' ') : [],
      selfType: self,
      cue
    };
  }

  const questions = [];
  function q(title, scene, ...options) {
    const id = questions.length + 1;
    questions.push({
      id,
      chapter: chapters[Math.floor((id-1)/5)],
      scene,
      title,
      options: options.map((option,i) => ({...option, key:'ABCD'[i]}))
    });
  }

  // ==================== 第一章：气质偏好与性格底色 (Q1 - Q5) ====================
  q('第一眼认识一个人时，哪种气质最容易吸引你？', '第一眼气质偏好',
    o('温柔体贴、笑容很暖，让人觉得特别好亲近',
      '2 0 1 -1 0 2 -1 1 -1 0', 'gentle_healer homemaker', 'cool_beauty tsundere', 'hearth',
      '第一眼最容易被温柔爱笑、让人毫无距离感的气质打动'),
    o('阳光有活力，走到哪里都能把气氛带动起来',
      '1 2 2 1 -1 0 1 0 -1 2', 'genki_sunshine straightforward', 'introvert cool_beauty', 'spark',
      '偏爱阳光开朗、能自然带动周围气氛的元气性格'),
    o('安静清冷、聪明克制，带一点高岭之花的距离感',
      '-2 -1 -1 1 2 0 -1 1 1 1', 'cool_beauty intellectual', 'genki_sunshine', 'rational',
      '会被安静清冷、带着一点距离感与理性气场的人吸引'),
    o('初看平平淡淡不起眼，相处久了才发现很有主见和味道',
      '1 -1 0 0 1 2 1 1 0 0', 'slice_of_life quiet_support low_drama', 'heavy_fate genki_sunshine', 'listener',
      '更欣赏初看不张扬、越相处越觉得耐看有主见的日常系气质'));

  q('两个人平时聊天，你最喜欢对方用哪种方式和你说话？', '日常说话风格',
    o('坦率直接，喜欢、开心或想念都大大方方直说',
      '1 1 2 0 0 0 0 1 -1 1', 'straightforward passionate', 'tsundere shy mysterious', 'spark',
      '喜欢有话直说、把心意大大方方表达出来的坦率沟通'),
    o('嘴上总爱逞强或嫌弃两句，行动上却比谁都关心你',
      '-1 1 -2 1 1 0 0 1 0 1', 'tsundere gap_charm protective', 'straightforward', 'listener',
      '很吃嘴硬心软、嘴上嫌弃行动却处处护着你的傲娇反差'),
    o('语气平淡地冷面吐槽，两个人像损友一样轻松互怼',
      '1 -1 1 0 1 2 2 1 0 0', 'deadpan_tease slice_of_life quiet_support', 'heavy_fate genki_sunshine', 'rational',
      '喜欢平时冷面吐槽、像熟稔损友一样轻松互怼的聊天节奏'),
    o('带点小恶魔式的调侃捉弄，总爱看你害羞或接不住招的样子',
      '0 1 0 1 1 1 2 1 0 0', 'playful gap_charm', 'shy', 'wanderer',
      '对那种游刃有余、爱带着笑意调侃捉弄你的说话方式毫无抵抗力'));

  q('在社交场合与人群里，你更倾向哪种类型的伴侣？', '社交与外向度',
    o('擅长交际、能自然照顾全场，也能带你融入新圈子',
      '1 2 1 2 0 0 1 0 -1 1', 'genki_sunshine leader', 'introvert shy', 'spark',
      '欣赏在人群中落落大方、能主动照顾全场气氛的社交能力'),
    o('有点怕生或社恐，在人多时会紧张，只在你面前彻底放松',
      '0 -2 -2 -2 0 1 -1 1 0 1', 'shy introvert gap_charm', 'leader genki_sunshine', 'listener',
      '会格外怜惜在生人面前怕生紧张、唯独对你敞开心扉的慢热性格'),
    o('不喜欢热闹应酬，更享受安安静静独处或只有两个人的空间',
      '0 -2 0 0 1 0 0 0 0 0', 'introvert independent slow_burn', 'genki_sunshine', 'rational',
      '同样不喜欢嘈杂应酬，偏爱安静不被打扰的二人独处空间'),
    o('在外成熟可靠、做事滴水不漏，私下却有意想不到的反差一面',
      '0 0 -1 2 2 1 0 1 2 0', 'leader gap_charm intellectual', 'shy', 'hearth',
      '着迷于在外独当一面、私下却只对你流露反差一面的成熟伴侣'));

  q('在恋爱关系里，你觉得最舒服的主导与分工模式是？', '相处主导权',
    o('对方更有主见和气场，拿不定主意时能稳稳带着你走',
      '0 1 1 2 1 -1 0 1 1 1', 'leader protective battle_partner', 'shy', 'listener',
      '在关系里更安心于由更有主见和气场的伴侣在关键时刻拿主意'),
    o('对方偏软萌温和、容易纠结，让你很想照顾和保护 TA',
      '2 -1 -1 -2 -1 2 -1 1 -1 0', 'shy gentle_healer', 'leader cool_beauty', 'hearth',
      '面对温和软萌的人反而会激发你的照顾欲与保护欲'),
    o('势均力敌、谁也不依附谁，能理性探讨也能互相较劲成长',
      '0 0 1 0 2 0 1 0 0 2', 'intellectual independent battle_partner', '', 'rational',
      '追求势均力敌、精神独立且能彼此较劲成长的对等关系'),
    o('不讲究谁主导谁，顺其自然、平平淡淡商量着来就好',
      '1 -1 0 0 1 2 0 1 -1 0', 'low_drama slice_of_life quiet_support', 'leader heavy_fate', 'hearth',
      '不喜欢刻意分强弱主次，更享受平平淡淡商量着来的松弛感'));

  q('动漫角色常见的“反差感”里，哪一种最戳你的喜好？', '最戳心的反差类型',
    o('平时高冷或傲气十足，一被真诚夸奖就耳根通红、不知所措',
      '-1 0 -2 1 1 0 0 1 1 0', 'tsundere cool_beauty gap_charm', 'straightforward genki_sunshine', 'listener',
      '最喜欢看平时高冷傲气的人在被真诚夸奖后耳根通红的反差'),
    o('平日吊儿郎当爱开玩笑，一到关键时刻却比谁都靠谱强大',
      '-1 2 1 2 1 -1 2 0 1 1', 'playful gap_charm battle_partner', 'shy low_drama', 'wanderer',
      '对平时爱开玩笑、危急关头却能稳稳扛起一切的王牌反差格外心动'),
    o('外表温柔文静，遇到认定的事和在乎的人却异常坚韧果断',
      '2 -1 0 0 0 1 -1 2 0 1', 'gentle_healer devoted protective', 'playful', 'hearth',
      '欣赏外表温和柔软、内心却在守护重要之人时无比坚韧的品格'),
    o('不需要刻意反差，表里如一、纯粹真诚就最打动我',
      '2 1 2 -1 -1 1 0 0 -2 1', 'straightforward genki_sunshine low_drama', 'mysterious gap_charm', 'spark',
      '比起复杂多面的伪装，更偏爱表里如一、澄澈坦荡的纯粹性格'));

  // ==================== 第二章：日常习惯与生活节奏 (Q6 - Q10) ====================
  q('难得周末两天完全空闲，你最想和伴侣怎么度过？', '理想周末安排',
    o('宅在家里做顿好菜，窝在沙发上追番、打游戏，彻底放松',
      '2 -1 0 -1 0 2 0 0 -1 -1', 'homemaker slice_of_life low_drama', 'adventurous', 'hearth',
      '周末最向往宅在家里做顿热饭、并肩窝在沙发上追番休息的安逸'),
    o('出门约会逛街、看展或打卡新店，把假期过得充实热闹',
      '1 2 1 0 0 0 2 0 -1 1', 'genki_sunshine playful slice_of_life', 'introvert', 'spark',
      '放假喜欢出门约会探店，和伴侣把周末过得鲜活热闹'),
    o('待在同一间屋子里各做各的事，互不打扰但随时能搭句话',
      '0 -1 0 0 1 1 0 0 0 0', 'introvert independent quiet_support', '', 'rational',
      '觉得待在同一空间各忙各的事、安静不黏腻才是最舒服的周末状态'),
    o('临时买张车票去周边城市或郊外走走，享受未知的小旅行',
      '0 1 1 1 0 -2 1 0 1 1', 'adventurous independent', 'homemaker low_drama', 'wanderer',
      '一有空闲就想和喜欢的人出门远行，去没去过的地方看新风景'));

  q('放到柴米油盐的日常生活里，你更偏爱哪种生活状态的伴侣？', '家务与生活能力',
    o('厨艺和家务都很拿手，能把三餐起居照顾得温暖妥帖',
      '2 0 0 0 0 2 -1 1 -1 0', 'homemaker gentle_healer protective', 'adventurous', 'hearth',
      '很眷恋伴侣擅长料理与家务、把三餐起居都打理得热气腾腾的踏实感'),
    o('生活上有点天然呆或小迷糊，偶尔需要你帮忙搭把手',
      '1 0 -1 -1 0 -1 0 0 0 0', 'gap_charm', '', 'listener',
      '觉得伴侣在生活里带点天然呆或小迷糊、需要你搭把手反而格外可爱'),
    o('做事井井有条，擅长查攻略、管预算，把生活安排得明明白白',
      '-1 0 1 2 2 1 -1 0 0 0', 'intellectual leader homemaker', 'playful', 'rational',
      '信赖在生活里做事井井有条、能把攻略与规划安排得明明白白的靠谱感'),
    o('不讲究精致家务，两个人随便吃点便利店或外卖也能乐在其中',
      '1 -1 1 0 1 2 1 1 0 0', 'slice_of_life deadpan_tease low_drama', 'heavy_fate', 'creator',
      '不在意家务精不精致，觉得一起吃顿便利店或外卖也能聊得很开心'));

  q('两个人平时相处，你最希望在哪类事情上有共同语言？', '共同兴趣与话题',
    o('音乐、绘画、写作或手工等创作爱好，能一起打磨作品或审美共鸣',
      '0 0 -1 -1 1 0 0 1 0 2', 'creative_partner passionate', 'leader', 'creator',
      '格外看重在音乐、绘画或写作等创作审美上的灵魂共鸣'),
    o('读书、推理、科技或深度话题，能聊得进理性的观点与思考',
      '-2 -1 0 1 2 0 0 1 1 1', 'intellectual cool_beauty', 'genki_sunshine', 'rational',
      '希望伴侣头脑清醒敏锐，能接得住深度阅读与理性思辨的话题'),
    o('美食探店、日常趣事与生活吐槽，再琐碎的小事也能聊得津津有味',
      '1 1 1 -1 -1 2 2 0 -1 -1', 'slice_of_life playful deadpan_tease', 'heavy_fate cool_beauty', 'hearth',
      '最享受围绕美食与生活琐事展开、永远不会冷场的日常闲聊'),
    o('运动、户外或并肩攻克难关，比起坐着聊天更喜欢一起流汗行动',
      '1 2 2 1 -1 -2 0 1 -1 2', 'battle_partner adventurous genki_sunshine', 'introvert shy', 'spark',
      '比起单纯坐着清谈，更喜欢在运动或并肩挑战难关的行动中培养默契'));

  q('纪念日或生日互送礼物时，哪种心意最能打动你？', '礼物与仪式感',
    o('平时默默记下你缺什么，送一件实用、刚好合你心意的日常物品',
      '1 -1 1 0 1 2 -1 1 -1 0', 'quiet_support homemaker low_drama', 'playful', 'hearth',
      '比起花哨排场，更会被对方默默观察你日常所需、送出实用礼物的细心打动'),
    o('花了很多时间亲手做的点心、围巾或手写卡片，笨拙却满是诚意',
      '2 -1 -1 0 0 1 0 2 0 1', 'gentle_healer devoted', '', 'listener',
      '最珍惜对方花心思亲手制作的礼物与字句里藏不住的笨拙真心'),
    o('嘴上说着“顺手买的别多想”，其实买下了你念叨很久的东西',
      '-1 0 -2 1 0 0 1 2 0 0', 'tsundere gap_charm devoted', 'straightforward', 'listener',
      '拆开那份嘴上说「顺手买的」实则记挂了你许久的礼物时最容易心软'),
    o('精心策划一场充满惊喜的约会或短途出行，给你十足的仪式感',
      '1 2 1 2 0 -1 2 1 1 1', 'playful adventurous leader', 'low_drama introvert', 'wanderer',
      '在重要的纪念日里，依然会被充满惊喜与仪式感的浪漫安排击中心脏'));

  q('如果有一段时间两个人都忙得不可开交，你觉得最舒服的联系频率是？', '忙碌期相处节奏',
    o('每天睡前留十几分钟通个话或发消息互道晚安，心里才踏实',
      '1 0 2 0 0 1 0 1 0 0', 'straightforward slice_of_life', '', 'hearth',
      '再忙也希望每天睡前留出几分钟互道晚安、稳稳确认彼此的陪伴'),
    o('各自专心忙手头的事，几天不联系也完全信任、不用刻意找话题',
      '0 -1 0 0 1 0 0 1 0 0', 'independent low_drama', '', 'rational',
      '忙碌时偏爱互不打扰、哪怕隔几天不联系也无需患得患失的独立信任'),
    o('线上不怎么多聊，但会默默替你带饭、留灯或算好时间去接你',
      '1 -1 -1 1 0 1 -1 2 0 0', 'quiet_support protective homemaker', 'playful', 'listener',
      '在忙碌疲惫的日子里，最感动于不多废话却默默替你留饭或接你回家的行动'),
    o('忙里偷闲随时甩来搞笑吐槽或表情包，几句话就能帮彼此回血',
      '0 2 1 0 0 1 2 1 -1 0', 'playful deadpan_tease genki_sunshine', '', 'spark',
      '喜欢在高压忙碌间隙随时互甩几句搞笑吐槽、瞬间帮彼此回血的轻松感'));

  // ==================== 第三章：情绪支持与摩擦处理 (Q11 - Q15) ====================
  q('当你遇到挫折、情绪跌到谷底时，最希望伴侣怎么安慰你？', '低谷期的情绪价值',
    o('温柔地抱住你、耐心听你把委屈说完，无条件包容你的脆弱',
      '2 -1 0 -1 -1 1 -1 2 -1 0', 'gentle_healer devoted quiet_support', 'cool_beauty deadpan_tease', 'listener',
      '情绪跌入谷底时，最需要一个不讲大道理的温柔拥抱和无条件倾听'),
    o('冷静帮你梳理问题卡在哪里，一起想出切实可行的破局办法',
      '0 0 1 1 2 0 -1 0 0 1', 'intellectual leader', '', 'rational',
      '受挫时比起感性哄劝，更信赖对方冷静帮你拆解难题、找到破局思路'),
    o('拉你出门吃顿大餐或吹吹风，用满满的元气把你的阴霾冲散',
      '1 2 2 1 -1 -1 1 0 -1 2', 'genki_sunshine passionate straightforward', 'introvert cool_beauty', 'spark',
      '心情低落时最希望有人一把拉你出门吃顿好的，用明朗活力带你走出低气压'),
    o('不追问也不刻意煽情，像平时一样安静陪在旁边等你自己缓过来',
      '1 -2 0 0 1 2 0 1 0 0', 'quiet_support introvert low_drama', 'genki_sunshine leader', 'rational',
      '难过时不想被追问，最感激对方不声不响陪在旁边给你留出缓神的空间'));

  q('两个人因为意见不合闹了别扭，你最认可哪种和好方式？', '争执与矛盾化解',
    o('不冷战不过夜，当天就把各自在意的点摊开讲清楚',
      '1 1 2 1 0 1 -1 1 -1 0', 'straightforward low_drama', 'tsundere mysterious', 'spark',
      '遇到分歧绝不想冷战过夜，最看重当天就把心结摊开讲明白的坦诚'),
    o('先各自冷静半天平复情绪，再心平气和地按逻辑商量对策',
      '1 -1 1 0 2 0 -1 1 0 0', 'intellectual independent', '', 'rational',
      '产生矛盾时习惯先给彼此留出冷静期，等情绪平复后再理性沟通边界'),
    o('对方先嘴硬撑一会儿，没过多久又别别扭扭找借口凑过来递台阶',
      '-1 0 -2 0 0 1 0 1 0 0', 'tsundere shy gap_charm', 'straightforward cool_beauty', 'listener',
      '看到对方明明嘴硬、却又很快别别扭扭主动凑过来递台阶的样子就会立刻消气'),
    o('用一句恰到好处的玩笑或美食给彼此台阶下，轻松翻篇不较真',
      '1 1 0 0 0 1 2 1 0 0', 'playful deadpan_tease slice_of_life', 'heavy_fate', 'hearth',
      '喜欢用一句幽默玩笑或一顿好吃的给彼此顺势递台阶，不抓着小摩擦死磕'));

  q('反过来，当伴侣自己遇到压力或难关时，哪种反应最让你心疼又心动？', '伴侣面对压力的状态',
    o('不再逞强，红着眼眶向你撒娇求助、全心全意依赖你',
      '2 0 0 -2 -1 1 -1 2 -1 0', 'shy gentle_healer devoted', 'independent leader', 'hearth',
      '当对方放下防备、毫无保留依赖并需要你的时候，最能触动你的保护欲'),
    o('在外人面前依旧强势稳重，唯独关上门面对你时才露出疲态',
      '-1 -1 -1 2 2 0 -1 1 2 0', 'leader cool_beauty gap_charm', 'genki_sunshine', 'listener',
      '最心疼那个在外人面前无所不能、唯独关起门在你面前才肯卸下坚强的人'),
    o('咬牙扛住压力不服输，擦干眼泪后拉着你一起继续死磕目标',
      '0 2 1 1 0 -1 0 1 -1 2', 'passionate battle_partner creative_partner', 'low_drama', 'creator',
      '会被那种不肯向挫折低头、擦干眼泪继续为热爱全力以赴的韧劲深深感染'),
    o('情绪一如既往地稳定淡然，天大的事也能波澜不惊地慢慢化解',
      '1 -1 0 0 1 2 1 1 0 0', 'low_drama quiet_support deadpan_tease', 'genki_sunshine', 'rational',
      '格外安心于伴侣遇到风浪依然情绪稳定、举重若轻把难题慢慢抚平的定力'));

  q('如果你在外面受了委屈或被人恶意针对，伴侣怎么做最合你心意？', '护短与支持方式',
    o('第一时间站到你身前霸气护短，绝不允许任何人欺负你',
      '0 1 2 2 -1 -1 0 2 0 2', 'protective leader battle_partner', 'shy introvert', 'spark',
      '受委屈时最心动于对方第一时间站到你身前霸气护短的坚定背影'),
    o('不动声色抓出对方的逻辑漏洞与证据，一句话帮你有理有据反击',
      '0 -1 1 1 2 0 1 0 1 0', 'intellectual cool_beauty deadpan_tease', '', 'rational',
      '欣赏不动声色抓住关键证据、用精准犀利的逻辑替你漂亮反击的头脑'),
    o('不急着在人前争吵，私下第一时间握住你的手安抚好你的心情',
      '2 -1 -1 -1 0 2 -1 1 -1 0', 'gentle_healer quiet_support homemaker', 'leader battle_partner', 'listener',
      '比起当众替你吵架，更贪恋私下第一时间握紧你的手、温柔安抚你情绪的体贴'),
    o('相信你有能力自己解决，同时做好准备随时配合你的下一步行动',
      '0 0 0 0 1 0 0 1 0 1', 'independent battle_partner', '', 'rational',
      '喜欢那种「相信你能独当一面，但只要需要随时并肩出手」的默契尊重'));

  q('从整体感情氛围来看，你内心最偏爱哪种温度的恋爱？', '感情浓度偏好',
    o('平淡安稳、几乎没有大起大落，像温水一样舒服长久',
      '1 -1 0 0 0 2 0 0 -1 0', 'low_drama slice_of_life homemaker', 'heavy_fate', 'hearth',
      '打心底偏爱没有大起大落、像温水一样安稳踏实的细水长流'),
    o('热烈明快，每天都能感受到满满的开心、夸奖与直球爱意',
      '2 2 2 0 -1 0 1 1 -2 2', 'genki_sunshine straightforward passionate', 'cool_beauty introvert slow_burn', 'spark',
      '向往热烈明朗、每天都有直球爱意与笑声回应的高甜氛围'),
    o('带点欢喜冤家式的斗嘴、傲娇与试探，日常充满小火花',
      '-1 1 -1 1 1 1 2 0 0 1', 'tsundere playful deadpan_tease', 'low_drama gentle_healer', 'creator',
      '觉得恋爱里带点欢喜冤家式的斗嘴与小试探才更有火花和趣味'),
    o('深沉唯一、认定彼此就不计代价，哪怕跨越漫长时光与宿命',
      '0 -1 0 1 0 -2 -1 2 2 1', 'heavy_fate devoted mysterious', 'low_drama slice_of_life', 'wanderer',
      '内心深处依然渴望跨越时间与风浪、把彼此视作唯一归宿的深刻羁绊'));

  // ==================== 第四章：恋爱距离与亲密表达 (Q16 - Q20) ====================
  q('从暧昧走向确定关系的过程，哪种节奏最吸引你？', '确认关系的节奏',
    o('不搞弯弯绕绕的拉扯，确认心动就干脆利落地直球表白',
      '1 2 2 1 -1 0 0 1 -1 1', 'straightforward genki_sunshine', 'tsundere slow_burn shy', 'spark',
      '在感情确认上讨厌暧昧拉扯，最欣赏看准心意就干脆表白的直球果敢'),
    o('两个人都有些骄傲好强，在双向试探与斗智中一步步挑明心意',
      '-1 0 -2 2 2 0 2 1 1 1', 'tsundere intellectual playful', 'straightforward low_drama', 'rational',
      '很享受两个聪明又好强的人在双向试探与交锋中慢慢挑明心意的张力'),
    o('从合拍的朋友或搭档做起，在日复一日的陪伴里自然走到一起',
      '1 -1 0 -1 0 2 1 0 -1 0', 'slow_burn slice_of_life quiet_support', 'heavy_fate', 'hearth',
      '更相信从合拍搭档做起、在日常相处中自然水到渠成的慢热感情'),
    o('性格害羞内敛，酝酿了很久才红着脸鼓起勇气向你靠近一小步',
      '1 -2 -2 -2 0 1 -1 1 0 0', 'shy slow_burn introvert', 'leader straightforward', 'listener',
      '会被害羞慢热的人鼓起全部勇气、红着脸向你迈出一小步的真诚深深打动'));

  q('在熟人或朋友面前，你更喜欢伴侣怎么表现你们的关系？', '公开场合的亲密度',
    o('大大方方牵手并肩，毫不遮掩地向身边人宣告你们是一对',
      '2 2 2 1 -1 0 0 1 -2 1', 'straightforward genki_sunshine', 'tsundere shy cool_beauty', 'spark',
      '喜欢在朋友面前也大大方方牵手、毫不遮掩彼此关系的坦荡安全感'),
    o('人前嘴硬害羞装作普通关系，一到私下独处就忍不住黏过来',
      '-1 0 -2 0 0 0 0 1 1 0', 'tsundere shy gap_charm', 'straightforward', 'listener',
      '偏爱人前害羞嘴硬装镇定、私下独处却悄悄黏过来的反差亲密'),
    o('不刻意秀恩爱，但顺手递水、挑走忌口菜的细节全是默契',
      '1 -1 0 0 0 2 1 1 -1 -1', 'slice_of_life quiet_support deadpan_tease', 'heavy_fate', 'hearth',
      '比起高调秀恩爱，更喜欢不声不响替你挑走忌口食物的自然默契'),
    o('在外保持克制得体的分寸感，把温柔只留给两个人的私密时刻',
      '0 -1 0 1 1 0 -1 1 1 0', 'cool_beauty independent mysterious', 'genki_sunshine', 'rational',
      '欣赏在公共场合保持得体分寸、把深情只留给二人私密时刻的克制感'));

  q('关于恋爱里的“黏人程度”与“个人空间”，你的真实态度是？', '占有欲与个人空间',
    o('很吃深情专一甚至带点占有欲，“眼里只有你”最让我有安全感',
      '1 0 0 1 -1 0 -1 2 1 1', 'devoted protective heavy_fate', 'independent low_drama', 'listener',
      '在亲密关系里很吃深情专一与坚定偏爱，被对方视作唯一会让你格外安心'),
    o('每天有温暖陪伴，但也各自保留正常的朋友圈与休闲时间',
      '2 0 1 -1 0 2 0 0 -1 0', 'slice_of_life low_drama homemaker', 'heavy_fate mysterious', 'hearth',
      '追求亲密有间、既有日常温暖陪伴又各自保留舒适社交圈的平衡关系'),
    o('非常看重个人独处空间，受不了时刻查岗或过度黏腻的捆绑',
      '0 -1 1 0 0 0 0 0 0 0', 'independent introvert', '', 'rational',
      '非常珍视独立独处的精神空间，只有不被黏腻捆绑才能自在呼吸'),
    o('平时各自专注学业或目标，见面约会时再高质量地全情投入',
      '0 0 1 0 1 0 0 0 0 2', 'independent passionate creative_partner', '', 'creator',
      '喜欢平时各自专注热爱与目标、重逢约会时再全情投入的成熟相处模式'));

  q('两个人私下独处时，哪种亲密互动最让你心动？', '私下心动的亲密瞬间',
    o('平时一贯骄傲或清冷的人，罕见地放软语气靠在你肩上撒娇',
      '-1 -1 -2 1 1 0 0 2 1 0', 'gap_charm tsundere cool_beauty', 'genki_sunshine straightforward', 'listener',
      '私下独处时，最受不了平日骄傲或清冷的人罕见放软声音靠过来撒娇'),
    o('带着狡黠笑意凑到耳边逗你，故意看你心跳加速的反应',
      '0 1 0 1 1 1 2 1 0 0', 'playful gap_charm', 'shy', 'wanderer',
      '独处时最容易被对方带着笑意凑近耳边的小恶魔式调侃撩乱心跳'),
    o('细致入微的温柔宠溺，比如替你吹干头发、煮热宵夜、轻声哄你',
      '2 -1 1 0 0 2 -1 2 -1 0', 'gentle_healer homemaker devoted', 'tsundere deadpan_tease', 'hearth',
      '在私下相处里最贪恋替你吹头发、煮热宵夜那种无微不至的温柔照顾'),
    o('没有肉麻情话，一边嫌弃你乱丢东西一边顺手帮你收拾妥当',
      '1 -1 0 0 1 2 2 1 0 0', 'deadpan_tease quiet_support slice_of_life', 'genki_sunshine', 'rational',
      '比起肉麻情话，更心动于对方一边顺口吐槽你一边替你把琐事收拾妥当的习惯'));

  q('下面哪种恋爱雷区是你最受不了、最想避开的？', '核心防雷排斥项',
    o('最怕有话不说非让我猜、动不动冷战或口是心非的拧巴拉扯',
      '1 1 2 0 0 1 0 0 -2 0', 'straightforward low_drama', 'tsundere mysterious', 'spark',
      '在感情里最反感口是心非的拧巴猜忌，只想要清清楚楚的坦诚沟通'),
    o('最怕关系过于沉重压抑、充满戏剧化苦情或让人窒息的紧绷感',
      '1 0 1 0 0 2 1 0 -1 0', 'slice_of_life low_drama', 'heavy_fate', 'hearth',
      '最想避开沉重压抑的苦情拉扯，只希望两个人待在一起轻松舒心'),
    o('最怕日子太过平淡温吞、毫无波澜和火花，像搭伙过日子的白开水',
      '-1 2 0 1 0 -2 2 1 1 2', 'passionate playful gap_charm', 'low_drama slice_of_life', 'wanderer',
      '不甘心把恋爱谈成毫无波澜的白开水，渴望持续的心动火花与生命力'),
    o('最怕对方过度自来熟、太吵闹，完全不给我留安静独处的时间',
      '0 -2 0 0 1 0 0 0 0 0', 'introvert independent', '', 'rational',
      '最怕过度喧闹与边界感缺失，需要能读懂沉默与独处空间的伴侣'));

  // ==================== 第五章：世界观舞台与理想关系 (Q21 - Q25) ====================
  q('如果能选一个动漫世界和伴侣共同生活，你最向往哪种舞台？', '偏爱的二次元世界观',
    o('温馨真实的现代校园或都市日常，在四季烟火与放学路上慢慢相爱',
      '1 0 0 0 0 2 1 1 -1 0', 'slice_of_life low_drama', 'heavy_fate battle_partner', 'hearth',
      '最向往在真实的现代校园或都市日常里，和喜欢的人走过平淡温暖的四季'),
    o('剑与魔法的奇幻异世界，在漫长旅途、自由冒险与营火晚风中同行',
      '1 0 0 0 1 -2 0 1 2 1', 'adventurous mysterious heavy_fate', 'homemaker low_drama', 'wanderer',
      '向往剑与魔法的奇幻旅途，在广阔未知的世界里与伴侣并肩看遍风景'),
    o('热血高燃的战斗或超凡世界，作为彼此最信赖的搭档并肩作战',
      '-1 2 1 2 1 -2 0 2 1 2', 'battle_partner protective leader', 'low_drama shy', 'spark',
      '偏爱高燃热血的世界舞台，渴望做彼此最能托付后背的战斗搭档'),
    o('围绕音乐、绘画、演出或创作展开的舞台，一起追逐闪闪发光的梦想',
      '1 1 0 0 1 0 0 1 0 2', 'creative_partner passionate', 'low_drama', 'creator',
      '渴望在围绕音乐、绘画或作品创作展开的舞台上与伴侣一起追梦发光'));

  q('在对待理想与人生态度上，哪种伴侣最让你打心底欣赏？', '人生态度与追求',
    o('有无比热爱的目标，哪怕跌倒无数次也拼尽全力去发光的追梦人',
      '0 2 1 1 0 -1 0 1 -1 2', 'passionate creative_partner', 'low_drama', 'creator',
      '打心底欣赏对热爱之事拼尽全力、眼里永远燃着一束光的追梦者'),
    o('不执着于宏大野心，懂得珍惜眼前三餐四季、把小日子过出幸福感的人',
      '2 -1 0 0 0 2 0 1 -1 -1', 'homemaker slice_of_life gentle_healer', 'heavy_fate leader', 'hearth',
      '觉得比起宏大野心，能把眼前三餐四季的平凡小日子过出幸福感才最难得'),
    o('活得通透从容，不内卷也不焦虑，按自己的步调慢慢探索世界的人',
      '0 -1 0 0 2 -1 1 0 2 -1', 'independent slow_burn mysterious', 'passionate leader', 'wanderer',
      '欣赏不被外界节奏裹挟、按自己的步调从容看世界的通透灵魂'),
    o('肩负着责任与原则，在风浪面前始终稳重可靠、守护身边人的人',
      '1 0 1 2 2 0 -1 2 0 1', 'leader protective battle_partner', 'playful shy', 'rational',
      '敬佩在风浪面前始终坚守原则、能稳稳扛起责任守护身边人的担当'));

  q('假如你们一起卷入一场棘手的危机，你最依赖哪种风格的搭档？', '危机时刻的搭档定位',
    o('头脑极其冷静敏锐，能迅速推理出破绽、制定最优解的智囊',
      '-2 -1 1 2 2 0 0 0 1 0', 'intellectual cool_beauty leader', 'shy gentle_healer', 'rational',
      '身处危机时最信赖头脑极其冷静、能一眼看穿破绽拿出最优解的智识搭档'),
    o('实力强悍果断，直接冲在最前面用行动替你撕开突破口的王牌',
      '-1 2 2 2 0 -2 1 1 0 2', 'battle_partner protective leader', 'introvert shy homemaker', 'spark',
      '危急关头最依赖实力强悍、能果断冲在最前方打破僵局的行动派王牌'),
    o('温柔坚定地稳住大后方，照顾好伤员与情绪，做你最安心的归处',
      '2 -1 0 -1 0 2 -1 2 -1 0', 'gentle_healer homemaker protective', 'cool_beauty', 'hearth',
      '在风浪之中，那个温柔稳住后方、永远替你留着安心归处的人最让你离不开'),
    o('心态平稳不慌乱，一边冷静吐槽局势一边不离不弃陪你撑到底的同伴',
      '1 -1 0 0 1 1 2 1 0 0', 'quiet_support deadpan_tease slow_burn', 'genki_sunshine', 'listener',
      '最珍惜危机里也不慌不乱、一边淡定吐槽一边不离不弃陪你走到最后的同伴'));

  q('如果用一句话概括你最向往的动漫伴侣关系，最贴近哪一种？', '理想伴侣关系模板',
    o('「平淡日常里的最佳损友兼合伙人，待在一起怎么都自在舒服」',
      '1 -1 1 0 1 2 2 0 -1 0', 'slice_of_life deadpan_tease quiet_support low_drama', 'heavy_fate', 'hearth',
      '心目中最理想的关系，就是平淡日常里既能互怼又能并肩的最佳搭档'),
    o('「温柔治愈的避风港，不管在外面多累，见到 TA 心就瞬间静下来」',
      '2 -1 1 -1 0 2 -1 2 -1 0', 'gentle_healer homemaker devoted', 'tsundere cool_beauty', 'listener',
      '把伴侣视作最温柔的避风港，无论在外面多疲惫只要见到对方就能安心'),
    o('「棋逢对手又口嫌体直的欢喜冤家，每天都充满较劲与心动张力」',
      '-1 1 -2 1 2 0 2 1 0 1', 'tsundere intellectual playful gap_charm', 'low_drama gentle_healer', 'rational',
      '最着迷于棋逢对手又口嫌体直、每次交锋都充满火花与心动张力的欢喜冤家'),
    o('「跨越漫长岁月或生死风浪，灵魂深处认定彼此唯一的宿命羁绊」',
      '0 -1 0 1 0 -2 -1 2 2 2', 'heavy_fate devoted battle_partner mysterious', 'low_drama slice_of_life', 'wanderer',
      '向往跨越漫长岁月与生死风浪、在灵魂深处彼此唯一认定的宿命羁绊'));

  q('最后一道题：如果只能锁定伴侣身上的一个核心特质，你最看重什么？', '最看重的核心特质',
    o('温柔体贴、善解人意，能把生活与情绪都照顾得暖洋洋的',
      '2 0 1 -1 0 2 -1 1 -1 0', 'gentle_healer homemaker quiet_support', 'cool_beauty tsundere', 'hearth',
      '归根结底最看重伴侣身上的温柔善解人意与把日常过得温暖妥帖的能力'),
    o('鲜活有趣——无论元气明朗还是冷面幽默，和 TA 在一起绝不无聊',
      '1 2 1 0 0 1 2 0 -1 1', 'genki_sunshine playful deadpan_tease', 'cool_beauty heavy_fate', 'spark',
      '归根结底最看重伴侣鲜活有趣的灵魂，和TA待在一起永远不会觉得沉闷无聊'),
    o('聪明独立、有主见有热爱，能作为对等的灵魂并肩成长',
      '-1 0 1 2 2 -1 0 0 1 2', 'intellectual independent creative_partner leader', 'shy', 'creator',
      '归根结底最看重伴侣清醒独立的头脑与热爱，渴望并肩成长的对等灵魂'),
    o('极致的专一与偏爱——哪怕外冷内热或嘴硬，也把全部真心只留给你',
      '-1 -1 -2 1 0 0 0 2 2 1', 'devoted tsundere gap_charm heavy_fate', 'low_drama', 'listener',
      '归根结底最看重那份哪怕外冷内热或嘴硬心软、却只把全部偏爱留给你的专一深情'));

  return {questions, chapters, dimensions, labels, tags, selfTypes};
})();
if (typeof module !== 'undefined') module.exports = Quiz;
