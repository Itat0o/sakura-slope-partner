'use strict';
const Quiz = (() => {
  const chapters = ['初遇与心动频率','日常相处与烟火温度','情绪共鸣与低谷支撑','恋爱张力与灵魂距离','世界观梦想与宿命羁绊'];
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

  q('四月的坡道上，风把你的画稿吹散了。捡起最后一张的那个人，怎样开口会让你记住这次相遇？', '四月坡道初遇',
    o('「这里的透视反了哦。」说完蹲下来，陪我把纸一张张排好。','1 -1 1 0 1 1 2','deadpan_tease quiet_support creative_partner','genki_sunshine','creator','在四月风大的坡道上，比起热闹的寒暄，更偏爱一边冷面点出画稿小问题、一边蹲下来陪你把纸页理齐的默契'),
    o('「这是你画的？好喜欢！」眼睛亮亮的，追着问我后续。','2 2 2 0 0 0 0 0 0 1','genki_sunshine straightforward','cool_beauty introvert','spark','在画稿被风吹散的初遇里，会被那双毫不掩饰亮起来的眼睛和追问后续的热忱瞬间打动'),
    o('「下次夹好。」语气有点冷，却把自己唯一的夹子给了我。','-1 -1 -2 1 0 0 0 1','tsundere cool_beauty gap_charm','straightforward','listener','哪怕对方开口语气微冷，也能一眼读懂那枚悄悄递过来的夹子里藏着的别扭善意'),
    o('「好像在哪里见过这片海。」望向远方，像在回忆很久以前。','0 -2 0 0 0 -1 0 0 2','mysterious heavy_fate','low_drama','wanderer','初见时一句望向远方的似曾相识，就足以让你对一个人身上的故事停下脚步'));

  q('社团招新快结束了，你在走廊尽头停下脚步。是哪一幕让你想推门进去？', '黄昏社团走廊',
    o('有人独自在窗边读旧书，听见脚步，默默挪开旁边的书包。','0 -2 -1 -1 1 0 -1','introvert slow_burn','genki_sunshine','listener','路过黄昏的社团活动室时，会为了窗边那个默默挪开书包留出半张座位的人推门进去'),
    o('排练又跑调了，鼓手笑着敲出四拍，把大家带回同一个节奏。','1 2 1 2 0 0 0 0 0 2','leader genki_sunshine passionate','introvert','spark','站在社团门外时，最向往那种哪怕跑调也能笑着敲出节拍、把所有人重新凝聚起来的感染力'),
    o('围裙上沾着面粉的前辈，给来晚的人留了一盘热曲奇。','2 0 0 0 0 2','homemaker gentle_healer','heavy_fate','hearth','在忙碌一天的傍晚，总会被围裙沾着面粉、替晚归的人留一盘热曲奇的温柔留住脚步'),
    o('台上紧张到说不出话的人，一碰到琴弦就像换了个人。','0 -1 -2 -2 0 0 0 0 0 2','shy gap_charm creative_partner','leader','creator','会被平时紧张得说不出整句话、可一碰到热爱的琴弦或画笔就判若两人的光芒深深吸引'));

  q('末班电车突然停运，刚认识的同行者提出了一个计划。你更愿意跟谁走？', '末班电车停运夜',
    o('已经查完三条换乘线路，连步行时间都算好了的人。','0 0 1 2 2 0 -1','intellectual leader','shy','rational','遇到末班车停运的突发状况时，最信赖那个已经把三条备选路线与步行时间都算得清清楚楚的人'),
    o('指着河堤说「听到烟花声了吗？去看看吧」的人。','0 2 1 0 0 -2 1','adventurous genki_sunshine','low_drama homemaker','wanderer','就算错过末班电车，也愿意跟着那个指着夜空说「去河堤看烟花吧」的人把意外变成冒险'),
    o('先问我冷不冷，陪我在便利店等家人来接的人。','2 -1 0 -1 0 2 0 1','protective low_drama','adventurous','hearth','在深夜停运的车站外，最让你安心的是先问你冷不冷、陪你在便利店暖光下安稳等候的体贴'),
    o('提议猜拳，输的人要在回程路上讲一个秘密的人。','0 1 0 1 0 0 2 0 1','playful mysterious','straightforward','wanderer','喜欢把漫长的夜路变成一场猜拳交换秘密的小游戏，在半真半假的玩笑里慢慢拉近距离'));

  q('交换联系方式后的第一个深夜，手机亮了。哪条消息会让你忍不住笑出来？', '深夜第一条消息',
    o('「睡了吗？没事，就是想你了。」','1 0 2 0 0 0 0 1 -1','straightforward devoted','tsundere cool_beauty','spark','深夜屏幕亮起时，最受不了一句不绕弯子的「没事，就是想你了」直直撞进心里'),
    o('「才没特意去找。」后面是我随口提过的绝版唱片链接。','-1 0 -2 0 0 0 1 1','tsundere devoted','straightforward','listener','看到那句嘴硬的「才没特意去找」后面跟着你随口提过的绝版唱片时，会忍不住笑着看穿这份心意'),
    o('一张猫趴在作业上的照片，配字「劳动仲裁中」。','0 -1 0 0 1 2 2','deadpan_tease slice_of_life','heavy_fate','hearth','比起刻意的情话，一张猫咪趴在书页上配着「劳动仲裁中」的冷幽默照片更能戳中你的笑点'),
    o('一段刚写好的旋律，最后几秒有慌忙按错键的声音。','0 -1 -1 -1 0 0 0 0 1 2','creative_partner shy','leader','creator','收到一段带着最后几秒慌乱按错键声响的未完成旋律时，会格外珍惜这份只发给你听的笨拙分享'));

  q('文化祭要拍一部短片。和你搭档的那个人，在哪个瞬间最有魅力？', '文化祭短片筹备',
    o('逐帧挑出穿帮镜头，和我辩到天黑才肯定稿。','-1 0 1 1 2 0 -1 0 0 2','intellectual passionate','low_drama','rational','一起做作品时，最欣赏能逐帧较真、哪怕和你辩论到天黑也不肯向平庸妥协的专业劲头'),
    o('主演怯场，二话不说披上斗篷，拉着我冲进镜头。','0 2 1 2 0 -1 1','battle_partner adventurous','introvert shy','spark','当现场出现意外冷场时，会被那个二话不说披上斗篷拉着你救场的果敢身影夺走目光'),
    o('全组散场后还在帮我剪片，递来耳机让我听新配乐。','1 -1 0 -1 0 1 0 1 0 1','quiet_support creative_partner','genki_sunshine','creator','人群散去后的活动室里，默默留下来帮你剪片、递过一只耳机问你新配乐好不好听的夜晚最让你心动'),
    o('独自去了山顶，带回一段谁都没见过的日出。','0 -1 0 1 0 -2 0 0 2','independent mysterious','homemaker','wanderer','总会被那种独自登顶、带回一段没人见过的破晓日出的独立灵魂所吸引'));

  q('周六醒来已经十点，窗外正下梅雨。你最期待两个人怎么消磨这一天？', '梅雨季的周六',
    o('冰箱里剩什么就煮什么，最后窝在沙发上看老番。','1 -1 0 0 0 2 0 0 -1','homemaker slice_of_life low_drama','adventurous heavy_fate','hearth','在梅雨淅沥的周六早晨，只想把冰箱剩菜煮一锅热腾腾的料理、两个人窝在沙发上看老番消磨一整天'),
    o('各占书桌一角，偶尔交换一本刚读到精彩处的书。','0 -2 0 -1 1 1 -1','introvert independent','genki_sunshine','rational','觉得最舒服的雨天相处，是各占书桌一角互不打扰、偶尔把读到精彩处的那一页推给对方看'),
    o('把客厅布置成摄影棚，一起试妆还原最喜欢的角色。','1 2 1 0 0 0 1 0 0 2','creative_partner genki_sunshine','introvert','creator','哪怕窗外下着雨，也想把客厅折腾成临时摄影棚，兴致勃勃地一起还原喜欢的作品与点子'),
    o('穿上雨衣坐反方向的巴士，在陌生小镇随意下车。','0 1 0 1 0 -2 1 0 1','adventurous','homemaker low_drama','wanderer','下雨的周末反而想披上雨衣坐上反方向的巴士，和喜欢的人在没去过的小站随机下车'));

  q('第一次一起做便当，玉子烧糊了。对方接下来的反应，你最吃哪一套？', '厨房里的焦糊玉子烧',
    o('轻轻接过锅铲，手把手教我控制火候。','2 0 0 1 1 2 -1','gentle_healer homemaker','tsundere','hearth','不小心把玉子烧煎糊时，最眷恋对方温和接过锅铲、站在身后手把手教你调小火候的耐心'),
    o('一本正经地宣布新品「炭烧限定」，自己先咬了一口。','1 0 0 0 0 1 2 1','deadpan_tease gap_charm','cool_beauty','listener','面对煎糊的便当，最吃那种一本正经命名为「炭烧限定」还率先替你咬下一口的冷面温柔'),
    o('边数落我笨手笨脚，边把自己那份完好的推过来。','-1 1 -2 1 0 1 0 1','tsundere protective','straightforward','listener','嘴上嫌弃你笨手笨脚、手却诚实地把那份金黄完好的玉子烧推到你面前的反差最让你招架不住'),
    o('拿出计时器，兴致勃勃地要和我做一组对照实验。','0 1 1 0 2 0 0 0 0 1','intellectual playful','shy','rational','连煎糊一次料理都能拿出秒表和你兴致勃勃做起火候对照实验的理科式浪漫最合你的胃口'));

  q('你们终于有了一间共用的小屋。回家打开灯，最想看到哪个角落？', '推开灯亮起的小屋',
    o('贴满车票和手绘地图的墙，还有两只随时能出发的背包。','0 1 0 0 0 -2 0 0 1 1','adventurous battle_partner','homemaker','wanderer','梦想中的共同小屋里，要有一面贴满远行车票与地图的墙，和两只随时能并肩出发的背包'),
    o('按季节换花的餐桌，杯子底下压着今天的留言。','2 0 1 0 0 2 0 1','homemaker devoted','independent','hearth','推门亮灯时，最想看见按季节换上鲜花的餐桌，和玻璃杯底下压着的一张手写日常便签'),
    o('两扇能关上的工作室门，门口各挂着请勿打扰的小牌。','-1 -1 1 1 1 0 -1','independent introvert','devoted','rational','哪怕住在同一屋檐下，也珍视两扇能安心关上的书房门与彼此独立专注的留白空间'),
    o('装满奇怪道具的百宝箱，每周随机抽一件玩新游戏。','0 2 0 0 0 0 2 0 1','playful gap_charm','cool_beauty','spark','希望家里永远留着一只装满稀奇点子的百宝箱，把平淡的每一周都过得像开盲盒一样有趣'));

  q('放学后常去的咖啡馆要关门了。对方想给店主留份礼物，你喜欢哪个点子？', '老咖啡馆告别礼',
    o('召集所有熟客，办一场热热闹闹的告别演出。','1 2 1 2 0 0 0 0 0 1','leader genki_sunshine','introvert shy','spark','与重要据点告别时，喜欢召集所有朋友办一场热热闹闹、不留遗憾的告别演出'),
    o('把这些年画在餐巾纸上的小漫画订成一本书。','1 -1 0 0 0 2 1 1','creative_partner slice_of_life','heavy_fate','creator','懂得把零散画在餐巾纸上的日常小涂鸦装订成册，把细碎时光妥帖收好'),
    o('悄悄留下手写的感谢信，趁店主读到前赶紧走。','1 -2 -2 -1 0 0 -1','shy quiet_support','leader straightforward','listener','表达心意时总带着一点害羞的克制，宁可悄悄放下一封认真手写的信再快步离开'),
    o('复原开店第一天的菜单，连旧招牌的字体都考据过。','0 -1 0 1 2 1 0 0 0 2','intellectual passionate','playful','rational','连准备一份纪念礼都会悄悄考据到开店初年的字体与配方，用极致的用心代替煽情'));

  q('两个人的日程突然都忙起来了。这样的一个月，怎样联系最舒服？', '忙碌月的联络频率',
    o('各自专心忙，周日再慢慢聊，一周没消息也不胡思乱想。','0 -1 0 0 0 1 -1 -2','independent low_drama','devoted heavy_fate','rational','在各自忙碌的日子里，喜欢互不捆绑、哪怕隔几天再慢慢聊也无需患得患失的松弛信任'),
    o('每天打个短电话，想念和疲惫都直接说。','1 0 2 0 0 1 0 1 -1','straightforward slice_of_life','tsundere mysterious','spark','就算日程再满，也希望每天留几分钟通个短电话，把想念与疲惫都坦率说给彼此听'),
    o('不催回复，但每次加班出来，路灯下总有熟悉的身影。','1 -1 -1 0 0 0 0 2','quiet_support devoted','independent','listener','从不催促消息回复，却会为晚归路灯下那个安静等你的熟悉身影瞬间心软'),
    o('每天发一道只有我们懂的暗号，凑齐就能解锁周末约会。','0 1 0 1 1 0 2 0 1','playful mysterious','low_drama','creator','再忙也想保留一点只有两个人懂的暗号与仪式感，像攒印章一样期待周末重逢'));

  q('努力了半年的选拔落榜了。坐在空荡荡的看台上，你希望身边的人怎么做？', '落榜后的空看台',
    o('什么也不问，把外套披在我身上，陪我坐到灯灭。','2 -2 -1 -1 0 0 -1 1','gentle_healer quiet_support','genki_sunshine','listener','在努力落空的低谷夜晚，不需要大道理，最需要一件轻轻披上肩头的外套和陪你坐到球场灯灭的沉默'),
    o('翻开记录本，指出我没注意到的进步和下一步练法。','0 0 1 1 2 0 -1 0 0 1','intellectual leader','shy','rational','跌倒时不想要空洞的安慰，更感激那个翻开笔记客观指出你的进步、陪你拆解下一步怎么赢回来的伙伴'),
    o('拉我站起来，朝空球场把不甘心全喊出来。','1 2 2 1 0 0 0 0 0 2','genki_sunshine passionate','cool_beauty introvert','spark','不甘心堵在胸口时，最渴望有人一把拉起你的手，陪你朝着空旷球场把委屈痛痛快快喊出来'),
    o('「明早六点，老地方。」从此每天都陪我练。','-1 -1 1 1 0 -1 -1 2','cool_beauty battle_partner','playful','creator','比起言语安慰，一句简短的「明早六点，老地方」和此后日复一日并肩陪练的行动更能给你力量'));

  q('因为一句无心的话，你们第一次吵架了。哪种和好方式最能打动你？', '第一次争执之后',
    o('当晚就敲门，坦白哪句话伤了心，也听我讲完。','1 0 2 1 0 0 -1 0 -1','straightforward low_drama','tsundere mysterious','spark','有了误会绝不想隔夜冷战，最珍视当晚就敲开房门、把委屈和在乎都摊开讲清楚的坦诚'),
    o('隔天别过脸递来两盒牛奶，小声说「昨天是我不好」。','0 -1 -2 -1 0 1 0 1','tsundere shy','straightforward leader','listener','看到对方隔天别过微红的脸递来两盒牛奶、小声咕哝「昨天是我不好」时，再大的脾气都会瞬间消散'),
    o('把吵架过程画成四格漫画，最后一格留给我填。','0 1 0 0 1 0 2','playful creative_partner','cool_beauty','creator','喜欢用四格漫画留出最后一格空白的幽默台阶，温柔化解掉面对面认错的紧绷'),
    o('约好各自冷静一天，再认真讨论以后相处的边界。','-1 -1 1 1 2 0 -1 -1','independent intellectual','genki_sunshine','rational','面对分歧时习惯先给彼此留出一天冷静梳理情绪，再心平气和地约定往后的边界'));

  q('社团群里有人误解了你，消息越刷越快。你最希望对方站在哪个位置？', '风波与误解之中',
    o('第一个站出来叫停争论，替我挡住恶意揣测。','0 1 2 2 0 0 0 1','protective leader','shy introvert','hearth','身处流言与误解旋涡时，那个第一时间站出来替你挡住恶意揣测的背影最让你有安全感'),
    o('冷静甩出原始记录，一句话点破矛盾。','-1 -1 1 1 2 0 1','cool_beauty deadpan_tease','genki_sunshine','rational','欣赏不动声色甩出事实记录、用一句精准冷冽的话直接终结无谓争吵的利落'),
    o('私聊问我还好吗，陪我整理好要说的话。','2 -1 0 -1 0 1 0 1','quiet_support gentle_healer','leader','listener','比起在众人面前替你出头，更感动于第一时间发来私聊问你还好吗、陪你慢慢理顺心情的细腻'),
    o('相信我能处理好，等我发出信号才一起行动。','0 0 0 0 0 -1 -1 1 1','independent battle_partner','protective','rational','看重并肩作战时「相信你能独当一面、但只要你给信号随时支援」的对等尊重'));

  q('凌晨两点，对方罕见地卸下了平日的伪装。哪一面让你更想靠近？', '凌晨两点的卸防瞬间',
    o('总爱逗我笑的人，忽然认真讲起最害怕失去的东西。','1 1 1 0 0 0 2 1 1','playful gap_charm','low_drama','listener','当那个平时总爱开玩笑逗你开心的人在深夜罕见地垂下眼、认真说起害怕失去的东西时，你最想伸手抱住TA'),
    o('看似无所不能的人，第一次问「我也可以依赖你吗？」','-1 0 -1 2 1 0 -1 0 1','leader gap_charm','shy','listener','当那个在外人面前无所不能的强者唯独向你露出疲态、轻声问「我也可以依赖你吗」时，最能触动你的心弦'),
    o('沉默寡言的人，把珍藏多年的旧信一封封摊开。','0 -2 -1 0 0 0 -1 1 2','introvert heavy_fate slow_burn','genki_sunshine','wanderer','愿意花很长的时间，去等一个沉默慢热的人把珍藏多年的旧信与心事一封封向你摊开'),
    o('永远温柔的人，这次哭着说想被好好抱一下。','2 0 2 -1 0 0 0 1','gentle_healer straightforward','tsundere cool_beauty','hearth','总在照顾别人的温柔灵魂终于肯在你面前掉眼泪、坦率说想被抱一下的时刻，最让你想拼尽全力珍惜'));

  q('你想放弃筹备已久的梦想。雨声里传来一句话，你希望听见哪句？', '雨夜里的梦想十字路口',
    o('「就算换一条路，回家也一直有热饭。」','2 -1 0 0 0 2 0 1','homemaker gentle_healer','battle_partner','hearth','在摇摆想退缩的雨夜，一句「就算换条路走，回家也永远有热饭」的兜底温柔最让你眼眶发烫'),
    o('「你骗得过别人，骗不过我。再试一次，我陪你。」','0 1 2 1 0 0 0 2 0 2','devoted passionate','low_drama independent','creator','在快要向现实低头时，最需要那个一眼看穿你的不甘心、坚定说「再试一次，我陪你」的同路人'),
    o('「决定权在你。想清楚之前，不必向任何人交代。」','-1 -1 1 0 1 0 -1 -1','independent cool_beauty','devoted','rational','迷茫时最感激不替你做决定、替你挡开外界催促并留出独立思考空间的清醒支持'),
    o('「那就先去拯救世界吧，顺路再想想。」','0 1 0 0 0 -2 2 0 1','adventurous deadpan_tease','homemaker','wanderer','喜欢用一句举重若轻的玩笑把沉重的焦虑揉碎，拉着你先去吹吹风看看更大世界的人'));

  q('夏日祭最后一束烟花升空，周围吵得什么也听不清。你期待怎样的告白？', '夏日祭终场烟花',
    o('等烟花停了，再清清楚楚地说一遍「我喜欢你」。','1 1 2 1 0 0 0 1 -1 1','straightforward passionate','tsundere shy','spark','在夏日祭喧嚣散去的余温里，最期待对方认真看着你的眼睛、不借烟花掩护清清楚楚说出的那句喜欢'),
    o('小指悄悄勾住我的手，走了很远都没松开。','1 -2 -2 -1 0 0 0 1','shy slow_burn','straightforward genki_sunshine','listener','比起大声告白，烟花下悄悄勾住你的小指、走过整条长街都没松开的安静温度更让你心跳加速'),
    o('「猜猜我喜欢谁？提示是，现在正脸红的那个。」','0 1 0 1 0 0 2','playful','cool_beauty','spark','连心动告白都带着狡黠笑意的那句「提示是现在正脸红的那个」，最能让你在烟花夜乱了呼吸'),
    o('递来一枚旧护符，说上一次错过我，已经等了太久。','0 -1 0 0 0 -1 -1 2 2','heavy_fate mysterious','low_drama slice_of_life','wanderer','会被那种跨越漫长时光递来旧护符、仿佛在无数次擦肩后终于重逢的宿命深情击中灵魂'));

  q('同学问起你们的关系。对方在众人面前的哪种反应，会让你偷偷心动？', '众人面前的关系提问',
    o('大方牵起我的手，笑着把我介绍给所有朋友。','2 2 2 1 0 0 0 0 -1','genki_sunshine straightforward','tsundere shy','spark','被旁人问起关系时，最喜欢对方毫不遮掩地牵起你的手、笑着把你介绍给全世界的光明正大'),
    o('嘴上说「关你什么事」，耳朵却红得藏不住。','-1 0 -2 1 0 0 0 0 1','tsundere gap_charm','straightforward','listener','看到对方嘴上逞强回一句「关你什么事」、耳根却一直红到脖子上的纯情反差，会忍不住在心里偷笑'),
    o('淡淡一句「固定饭搭子」，顺手挑走我不吃的葱。','1 -1 0 0 0 2 2 1','deadpan_tease slice_of_life','heavy_fate','hearth','嘴上云淡风轻地说是「固定饭搭子」、筷子却极其自然替你挑走碗里葱花的日常默契最戳中你'),
    o('先看向我，等我点头才说出我们的小秘密。','1 -1 -1 -1 0 0 -1 1 1','quiet_support slow_burn','leader','rational','在公开关系前会先投来征询目光、等确认你点头才微笑着承认的细致尊重，最让你感到被珍视'));

  q('约会途中遇见对方从前喜欢过的人。你更欣赏怎样的安全感？', '偶遇过往的瞬间',
    o('主动讲清那段过去，再认真告诉我现在的选择。','1 0 2 0 0 0 -1 2 -1','straightforward devoted','mysterious tsundere','spark','在感情里最看重毫不隐瞒讲清过往、再郑重确认「现在与未来只选择你」的笃定安全感'),
    o('礼貌寒暄后自然道别，一切和平常一样。','0 -1 0 0 0 1 -1 -1','low_drama independent','heavy_fate','rational','欣赏礼貌得体寒暄后自然翻篇、不把过去变成戏剧化拉扯的成熟与从容'),
    o('突然凑过来问「吃醋了吗」，笑着把手握得更紧。','0 1 0 1 0 0 2 1','playful protective','cool_beauty','hearth','哪怕有一点小微妙，只要对方笑着凑过来问一句「吃醋了吗」再把你的手握得更紧，就能瞬间化作甜蜜'),
    o('当时一脸淡定，回家才笨拙地解释了半小时。','-1 -1 -2 0 1 1 0 1','cool_beauty gap_charm','genki_sunshine','listener','在外人面前维持着清冷淡定、回到家却生怕你误会而笨拙解释半小时的反差最让你心软'));

  q('交往一周年，信箱里躺着一个小包裹。你最想拆出什么？', '一周年信箱里的礼物',
    o('一册双人画集，里面全是我以为对方没注意的小事。','2 -1 -1 0 0 1 0 2','creative_partner quiet_support','adventurous','creator','纪念日最打动你的不是昂贵礼盒，而是一本把你以为没人留意的小习惯都悄悄画下来的双人手账'),
    o('一张没有目的地的车票，背面写着「敢不敢跟我走？」','0 2 1 2 0 -2 1 0 1','adventurous mysterious','homemaker low_drama','wanderer','一周年拆开一张写着「敢不敢跟我走」的无目的地车票时，会毫不犹豫地收拾行囊奔赴下一场未知'),
    o('一把备用钥匙，和一份认真算过的两人生活预算。','0 0 1 1 2 2 -1','intellectual homemaker','adventurous','hearth','一把沉甸甸的备用钥匙配上一份认真规划好未来的双人生活清单，是你眼里最踏实浪漫的情书'),
    o('去年弄丢的挂件，附言「顺路找到的，别多想」。','-1 0 -2 0 0 0 0 2','tsundere devoted','straightforward','listener','拆出去年遗失的小挂件和那句欲盖弥彰的「顺路找到的，别多想」时，会读懂那份藏了一整年的深情'));

  q('毕业季的天台上，晚风吹得有点凉。你想让这段感情保持怎样的温度？', '毕业季天台的晚风',
    o('像晒过的棉被，安稳到在一起发呆也很幸福。','2 -1 0 -1 0 2 -1 0 -1 -1','low_drama slice_of_life','heavy_fate battle_partner','hearth','希望往后的感情像晒过太阳的蓬松棉被一样，不用惊心动魄，哪怕只是并肩发呆也满是暖意'),
    o('像棋逢对手，每次交锋都能看到对方藏着的新招。','-1 0 0 1 2 0 2 0 1','intellectual playful','gentle_healer','rational','向往棋逢对手的恋爱张力，无论过去多久，每次交谈交锋依然能被彼此的新想法惊艳'),
    o('像并排燃烧的火焰，互相追赶着去更大的舞台。','0 2 1 1 0 -1 0 1 0 2','battle_partner passionate','low_drama introvert','creator','渴望像两簇并排燃烧的火焰一样，在追逐各自舞台的路上彼此照亮、永不掉队'),
    o('像冬夜慢慢亮起的星星，几年后还在读懂彼此。','0 -2 -1 0 0 0 -1 1 2','slow_burn introvert','genki_sunshine straightforward','listener','偏爱像冬夜星辰那样慢热绵长的感情，不急着一下子看尽全部，留着往后许多年慢慢读懂彼此'));

  q('忽然被召唤到异世界，公会允许你选一位同行者。你会把后背交给谁？', '异世界同行契约',
    o('永远走在最前面，连路边小村也要救下的勇者。','2 2 1 2 0 -2 0 1 0 2','leader protective battle_partner','introvert','spark','若踏入未知的异世界旅途，最想把后背交给那个永远走在最前方、连无名小村也温柔守护的勇者'),
    o('喜欢绕路收集无用魔法，读得懂千年前碑文的学者。','0 -2 0 0 2 -2 -1 0 2','intellectual introvert independent','genki_sunshine','wanderer','在漫长的奇幻旅途中，最想和那个喜欢绕路收集无用小魔法、能读懂千年碑文的安静旅伴同行'),
    o('替我包好伤口，还记得在营火旁煮汤的治疗师。','2 -1 0 -1 0 1 -1 2','gentle_healer protective homemaker','tsundere','hearth','比起锋芒毕露的战力，那个替你包扎好伤口、在深夜营火旁守着一锅热汤的人才是你想回到的归处'),
    o('看起来吊儿郎当，危急时刻却能独自逆转局面的王牌。','-1 1 1 2 1 -1 2 0 1','playful gap_charm battle_partner','shy','wanderer','最着迷于平时吊儿郎当爱开玩笑、可在绝境降临时能笑着站在你身前逆转一切的可靠王牌'));

  q('时间在同一天循环，只有你们记得昨天。第十次清晨，你希望对方在做什么？', '第十次时间循环的清晨',
    o('写满一面墙的公式，终于找到了循环的破绽。','-1 -1 0 1 2 0 -1 0 1 2','intellectual passionate','low_drama','rational','就算困在不断重复的时间循环里，也相信那个写满一墙推演公式的冷静头脑终会陪你找到破局出口'),
    o('守在我的门口，哪怕重复一百次也要阻止那场意外。','0 -1 0 1 0 -2 -1 2 2','heavy_fate devoted protective','low_drama independent','listener','会被那个哪怕在轮回里重复千百遍、清晨推门依然执着守在门外只为护你周全的人彻底击溃防线'),
    o('端来早餐，说今天先好好休息，明天再想办法。','2 -1 0 -1 0 2 0 0 -1','gentle_healer low_drama','heavy_fate','hearth','即使世界停在同一天，也贪恋对方端来温热早餐、柔声说「今天先歇一歇，明天再想办法」的松弛守护'),
    o('拎着两把吉他，邀我去车站办一场不会留痕的演唱会。','0 2 1 0 0 -1 2 0 0 1','creative_partner adventurous','cool_beauty','creator','既然明天不会留下痕迹，最想和拎着吉他的TA冲去车站广场，办一场只属于你们两个人的盛大演出'));

  q('战斗结束，王都送来封赏。哪一种选择会让你觉得「果然是我喜欢的人」？', '庆功夜后的抉择',
    o('谢绝头衔，独自踏上追寻身世的远路。','-1 -1 0 1 0 -2 -1 -1 2','mysterious independent cool_beauty','homemaker','wanderer','喧嚣落幕之后，那个淡然谢绝封赏与虚名、转身走向远方追寻本心的孤高身影最让你心折'),
    o('接下重建城市的责任，熬夜规划每个人的归处。','1 0 1 2 2 1 0 1 0 2','leader protective','introvert','rational','敬佩在胜利后依然挑起沉甸甸的责任、挑灯夜战替所有人妥善规划归处的担当'),
    o('用全部奖金开间小店，让漂泊的伙伴随时有地方落脚。','2 0 0 0 0 2 0 1','homemaker slice_of_life','heavy_fate','hearth','历经风雨后把全部赏金换成一间亮着暖灯的小店、让漂泊伙伴随时有处落脚的选择最合你的心意'),
    o('嘴上嫌奖章太土，背地里却把我的那枚擦得锃亮。','-1 0 -2 0 0 0 1 1','tsundere gap_charm','straightforward','listener','嘴上嫌弃纪念勋章俗气、背地里却偷偷把属于你的那一枚擦得一尘不染的小心思最让你觉得可爱'));

  q('通往现实的门只剩一分钟就要关上。临别前，哪句话会让你一直记得？', '倒计时一分钟的门扉',
    o('「下次见面，我一定能比今天更坦率一点。」','0 -1 -2 -1 0 0 0 1','shy slow_burn','straightforward leader','listener','在临别倒计时的风里，那句红着眼眶许下的「下次见面我一定会更坦率一点」，足够让你记挂很久很久'),
    o('「我会找到你。换多少次世界，答案都一样。」','1 1 2 1 0 -1 0 2 1 2','heavy_fate devoted','low_drama independent','wanderer','灵魂深处依然向往那句「无论换多少个世界，我都会重新找到你」的唯一笃定'),
    o('「记得按时吃饭。还有，你的围巾戴反了。」','1 -1 0 0 0 2 2','deadpan_tease quiet_support','heavy_fate','hearth','哪怕只剩最后一分钟道别，比起催泪誓言，一句强忍不舍的「记得按时吃饭，还有围巾戴反了」更让你破防'),
    o('「别等我，去看你想看的世界。回来交换故事吧。」','0 1 1 0 0 -1 0 -2 0 1','independent adventurous','devoted','rational','最潇洒动人的告别不是彼此束缚，而是笑着约定「各自去看想看的世界，重逢时再交换故事」'));

  q('片尾曲响起，镜头又回到开满樱花的坡道。十年后的你们，在做什么？', '十年后的樱花坡道',
    o('拎着刚买的菜，并肩商量今晚要不要多做一道甜点。','2 -1 0 0 0 2 0 1 -1','slice_of_life homemaker low_drama','heavy_fate adventurous','hearth','当十年后的樱花再次落满坡道，你最想要的结局不过是拎着刚买的菜，并肩商量今晚多做一道甜点'),
    o('跑向首映礼，海报上终于并排写下了我们的名字。','1 2 1 0 0 0 0 1 0 2','creative_partner passionate','low_drama','creator','十年后最浪漫的画面，是并肩奔向首映礼现场，抬头看见海报上终于并排印着你们两个人的名字'),
    o('在漫长的旅途中重逢，沉默片刻，像昨天才分别。','0 -2 -1 0 0 -2 -1 1 2','heavy_fate slow_burn','genki_sunshine','wanderer','相信真正深刻的羁绊经得起漫长岁月，哪怕十年后在坡道重逢，沉默相视也像昨天刚刚道别'),
    o('为了谁先到坡顶打赌，跑到一半又笑着拉起对方。','1 2 1 1 0 0 2','playful genki_sunshine','cool_beauty introvert','spark','哪怕过了十年，也想在樱花坡道上像少年时那样打赌谁先跑到坡顶、跑到一半又笑着回头拉住彼此的手'));

  return {questions, chapters, dimensions, labels, tags, selfTypes};
})();
if (typeof module !== 'undefined') module.exports = Quiz;
