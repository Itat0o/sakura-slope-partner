'use strict';
const Quiz = (() => {
  const chapters = ['初遇与心动频率','日常相处与烟火温度','情绪共鸣与低谷支撑','恋爱张力与灵魂距离','世界观梦想与宿命羁绊'];
  const dimensions = 'warmth energy directness dominance intellect domestic playfulness devotion mystery passion'.split(' ');
  const labels = '温柔 元气 坦率 主导 智识 居家 趣味 深情 神秘 热忱'.split(' ');
  const tags = {
    gap_charm:'反差萌', slice_of_life:'日常陪伴', protective:'守护欲', devoted:'专一深情',
    passionate:'炽热初心', battle_partner:'并肩作战', heavy_fate:'宿命羁绊', creative_partner:'创作搭档',
    intellectual:'理性才智', mysterious:'神秘感', playful:'俏皮捉弄', leader:'引领者',
    quiet_support:'默默支持', introvert:'内向独处', gentle_healer:'温柔治愈', genki_sunshine:'元气阳光',
    tsundere:'傲娇', slow_burn:'慢热', homemaker:'居家能手', straightforward:'坦率直球',
    independent:'独立自主', cool_beauty:'清冷气质', deadpan_tease:'冷面吐槽', shy:'害羞', adventurous:'冒险精神', low_drama:'平稳安心'
  };
  // Signed shifts, in dimension order. Larger shifts also express stronger salience.
  function o(text, shifts, prefer, avoid='') {
    const dimWeights = {}, importance = {};
    shifts.split(' ').forEach((v,i) => {
      if (+v) {
        dimWeights[dimensions[i]] = +v;
        importance[dimensions[i]] = Math.abs(+v);
      }
    });
    return {text, dimWeights, importance, preferTags:prefer.split(' '), avoidTags:avoid ? avoid.split(' ') : []};
  }
  const questions = [];
  function q(title,...options) {
    const id = questions.length + 1;
    questions.push({id, chapter:chapters[Math.floor((id-1)/5)], title,
      options:options.map((option,i)=>({...option, key:'ABCD'[i]}))});
  }

  q('四月的坡道上，风把你的画稿吹散了。捡起最后一张的那个人，怎样开口会让你记住这次相遇？',
    o('「这里的透视反了哦。」说完蹲下来，陪我把纸一张张排好。','1 -1 1 0 1 1 2','deadpan_tease quiet_support creative_partner'),
    o('「这是你画的？好喜欢！」眼睛亮亮的，追着问我后续。','2 2 2 0 0 0 0 0 0 1','genki_sunshine straightforward'),
    o('「下次夹好。」语气有点冷，却把自己唯一的夹子给了我。','-1 -1 -2 1 0 0 0 1','tsundere cool_beauty gap_charm'),
    o('「好像在哪里见过这片海。」望向远方，像在回忆很久以前。','0 -2 0 0 0 -1 0 0 2','mysterious heavy_fate'));

  q('社团招新快结束了，你在走廊尽头停下脚步。是哪一幕让你想推门进去？',
    o('有人独自在窗边读旧书，听见脚步，默默挪开旁边的书包。','0 -2 -1 -1 1 0 -1','introvert slow_burn'),
    o('排练又跑调了，鼓手笑着敲出四拍，把大家带回同一个节奏。','1 2 1 2 0 0 0 0 0 2','leader genki_sunshine passionate'),
    o('围裙上沾着面粉的前辈，给来晚的人留了一盘热曲奇。','2 0 0 0 0 2','homemaker gentle_healer'),
    o('台上紧张到说不出话的人，一碰到琴弦就像换了个人。','0 -1 -2 -2 0 0 0 0 0 2','shy gap_charm creative_partner'));

  q('末班电车突然停运，刚认识的同行者提出了一个计划。你更愿意跟谁走？',
    o('已经查完三条换乘线路，连步行时间都算好了的人。','0 0 1 2 2 0 -1','intellectual leader'),
    o('指着河堤说「听到烟花声了吗？去看看吧」的人。','0 2 1 0 0 -2 1','adventurous genki_sunshine'),
    o('先问我冷不冷，陪我在便利店等家人来接的人。','2 -1 0 -1 0 2 0 1','protective low_drama'),
    o('提议猜拳，输的人要在回程路上讲一个秘密的人。','0 1 0 1 0 0 2 0 1','playful mysterious'));

  q('交换联系方式后的第一个深夜，手机亮了。哪条消息会让你忍不住笑出来？',
    o('「睡了吗？没事，就是想你了。」','1 0 2 0 0 0 0 1 -1','straightforward devoted','tsundere'),
    o('「才没特意去找。」后面是我随口提过的绝版唱片链接。','-1 0 -2 0 0 0 1 1','tsundere devoted'),
    o('一张猫趴在作业上的照片，配字「劳动仲裁中」。','0 -1 0 0 1 2 2','deadpan_tease slice_of_life'),
    o('一段刚写好的旋律，最后几秒有慌忙按错键的声音。','0 -1 -1 -1 0 0 0 0 1 2','creative_partner shy'));

  q('文化祭要拍一部短片。和你搭档的那个人，在哪个瞬间最有魅力？',
    o('逐帧挑出穿帮镜头，和我辩到天黑才肯定稿。','-1 0 1 1 2 0 -1 0 0 2','intellectual passionate'),
    o('主演怯场，二话不说披上斗篷，拉着我冲进镜头。','0 2 1 2 0 -1 1','battle_partner adventurous'),
    o('全组散场后还在帮我剪片，递来耳机让我听新配乐。','1 -1 0 -1 0 1 0 1 0 1','quiet_support creative_partner'),
    o('独自去了山顶，带回一段谁都没见过的日出。','0 -1 0 1 0 -2 0 0 2','independent mysterious'));

  q('周六醒来已经十点，窗外正下梅雨。你最期待两个人怎么消磨这一天？',
    o('冰箱里剩什么就煮什么，最后窝在沙发上看老番。','1 -1 0 0 0 2 0 0 -1','homemaker slice_of_life low_drama'),
    o('各占书桌一角，偶尔交换一本刚读到精彩处的书。','0 -2 0 -1 1 1 -1','introvert independent'),
    o('把客厅布置成摄影棚，一起试妆还原最喜欢的角色。','1 2 1 0 0 0 1 0 0 2','creative_partner genki_sunshine'),
    o('穿上雨衣坐反方向的巴士，在陌生小镇随意下车。','0 1 0 1 0 -2 1 0 1','adventurous','homemaker'));

  q('第一次一起做便当，玉子烧糊了。对方接下来的反应，你最吃哪一套？',
    o('轻轻接过锅铲，手把手教我控制火候。','2 0 0 1 1 2 -1','gentle_healer homemaker'),
    o('一本正经地宣布新品「炭烧限定」，自己先咬了一口。','1 0 0 0 0 1 2 1','deadpan_tease gap_charm'),
    o('边数落我笨手笨脚，边把自己那份完好的推过来。','-1 1 -2 1 0 1 0 1','tsundere protective'),
    o('拿出计时器，兴致勃勃地要和我做一组对照实验。','0 1 1 0 2 0 0 0 0 1','intellectual playful'));

  q('你们终于有了一间共用的小屋。回家打开灯，最想看到哪个角落？',
    o('贴满车票和手绘地图的墙，还有两只随时能出发的背包。','0 1 0 0 0 -2 0 0 1 1','adventurous battle_partner'),
    o('按季节换花的餐桌，杯子底下压着今天的留言。','2 0 1 0 0 2 0 1','homemaker devoted'),
    o('两扇能关上的工作室门，门口各挂着请勿打扰的小牌。','-1 -1 1 1 1 0 -1','independent introvert'),
    o('装满奇怪道具的百宝箱，每周随机抽一件玩新游戏。','0 2 0 0 0 0 2 0 1','playful gap_charm'));

  q('放学后常去的咖啡馆要关门了。对方想给店主留份礼物，你喜欢哪个点子？',
    o('召集所有熟客，办一场热热闹闹的告别演出。','1 2 1 2 0 0 0 0 0 1','leader genki_sunshine'),
    o('把这些年画在餐巾纸上的小漫画订成一本书。','1 -1 0 0 0 2 1 1','creative_partner slice_of_life'),
    o('悄悄留下手写的感谢信，趁店主读到前赶紧走。','1 -2 -2 -1 0 0 -1','shy quiet_support'),
    o('复原开店第一天的菜单，连旧招牌的字体都考据过。','0 -1 0 1 2 1 0 0 0 2','intellectual passionate'));

  q('两个人的日程突然都忙起来了。这样的一个月，怎样联系最舒服？',
    o('各自专心忙，周日再慢慢聊，一周没消息也不胡思乱想。','0 -1 0 0 0 1 -1 -2','independent low_drama','devoted'),
    o('每天打个短电话，想念和疲惫都直接说。','1 0 2 0 0 1 0 1 -1','straightforward slice_of_life'),
    o('不催回复，但每次加班出来，路灯下总有熟悉的身影。','1 -1 -1 0 0 0 0 2','quiet_support devoted'),
    o('每天发一道只有我们懂的暗号，凑齐就能解锁周末约会。','0 1 0 1 1 0 2 0 1','playful mysterious'));

  q('努力了半年的选拔落榜了。坐在空荡荡的看台上，你希望身边的人怎么做？',
    o('什么也不问，把外套披在我身上，陪我坐到灯灭。','2 -2 -1 -1 0 0 -1 1','gentle_healer quiet_support'),
    o('翻开记录本，指出我没注意到的进步和下一步练法。','0 0 1 1 2 0 -1 0 0 1','intellectual leader'),
    o('拉我站起来，朝空球场把不甘心全喊出来。','1 2 2 1 0 0 0 0 0 2','genki_sunshine passionate'),
    o('「明早六点，老地方。」从此每天都陪我练。','-1 -1 1 1 0 -1 -1 2','cool_beauty battle_partner'));

  q('因为一句无心的话，你们第一次吵架了。哪种和好方式最能打动你？',
    o('当晚就敲门，坦白哪句话伤了心，也听我讲完。','1 0 2 1 0 0 -1 0 -1','straightforward low_drama'),
    o('隔天别过脸递来两盒牛奶，小声说「昨天是我不好」。','0 -1 -2 -1 0 1 0 1','tsundere shy'),
    o('把吵架过程画成四格漫画，最后一格留给我填。','0 1 0 0 1 0 2','playful creative_partner'),
    o('约好各自冷静一天，再认真讨论以后相处的边界。','-1 -1 1 1 2 0 -1 -1','independent intellectual'));

  q('社团群里有人误解了你，消息越刷越快。你最希望对方站在哪个位置？',
    o('第一个站出来叫停争论，替我挡住恶意揣测。','0 1 2 2 0 0 0 1','protective leader'),
    o('冷静甩出原始记录，一句话点破矛盾。','-1 -1 1 1 2 0 1','cool_beauty deadpan_tease'),
    o('私聊问我还好吗，陪我整理好要说的话。','2 -1 0 -1 0 1 0 1','quiet_support gentle_healer'),
    o('相信我能处理好，等我发出信号才一起行动。','0 0 0 0 0 -1 -1 1 1','independent battle_partner'));

  q('凌晨两点，对方罕见地卸下了平日的伪装。哪一面让你更想靠近？',
    o('总爱逗我笑的人，忽然认真讲起最害怕失去的东西。','1 1 1 0 0 0 2 1 1','playful gap_charm'),
    o('看似无所不能的人，第一次问「我也可以依赖你吗？」','-1 0 -1 2 1 0 -1 0 1','leader gap_charm'),
    o('沉默寡言的人，把珍藏多年的旧信一封封摊开。','0 -2 -1 0 0 0 -1 1 2','introvert heavy_fate slow_burn'),
    o('永远温柔的人，这次哭着说想被好好抱一下。','2 0 2 -1 0 0 0 1','gentle_healer straightforward'));

  q('你想放弃筹备已久的梦想。雨声里传来一句话，你希望听见哪句？',
    o('「就算换一条路，回家也一直有热饭。」','2 -1 0 0 0 2 0 1','homemaker gentle_healer'),
    o('「你骗得过别人，骗不过我。再试一次，我陪你。」','0 1 2 1 0 0 0 2 0 2','devoted passionate'),
    o('「决定权在你。想清楚之前，不必向任何人交代。」','-1 -1 1 0 1 0 -1 -1','independent cool_beauty'),
    o('「那就先去拯救世界吧，顺路再想想。」','0 1 0 0 0 -2 2 0 1','adventurous deadpan_tease'));

  q('夏日祭最后一束烟花升空，周围吵得什么也听不清。你期待怎样的告白？',
    o('等烟花停了，再清清楚楚地说一遍「我喜欢你」。','1 1 2 1 0 0 0 1 -1 1','straightforward passionate'),
    o('小指悄悄勾住我的手，走了很远都没松开。','1 -2 -2 -1 0 0 0 1','shy slow_burn'),
    o('「猜猜我喜欢谁？提示是，现在正脸红的那个。」','0 1 0 1 0 0 2','playful'),
    o('递来一枚旧护符，说上一次错过我，已经等了太久。','0 -1 0 0 0 -1 -1 2 2','heavy_fate mysterious'));

  q('同学问起你们的关系。对方在众人面前的哪种反应，会让你偷偷心动？',
    o('大方牵起我的手，笑着把我介绍给所有朋友。','2 2 2 1 0 0 0 0 -1','genki_sunshine straightforward'),
    o('嘴上说「关你什么事」，耳朵却红得藏不住。','-1 0 -2 1 0 0 0 0 1','tsundere gap_charm'),
    o('淡淡一句「固定饭搭子」，顺手挑走我不吃的葱。','1 -1 0 0 0 2 2 1','deadpan_tease slice_of_life'),
    o('先看向我，等我点头才说出我们的小秘密。','1 -1 -1 -1 0 0 -1 1 1','quiet_support slow_burn'));

  q('约会途中遇见对方从前喜欢过的人。你更欣赏怎样的安全感？',
    o('主动讲清那段过去，再认真告诉我现在的选择。','1 0 2 0 0 0 -1 2 -1','straightforward devoted'),
    o('礼貌寒暄后自然道别，一切和平常一样。','0 -1 0 0 0 1 -1 -1','low_drama independent'),
    o('突然凑过来问「吃醋了吗」，笑着把手握得更紧。','0 1 0 1 0 0 2 1','playful protective'),
    o('当时一脸淡定，回家才笨拙地解释了半小时。','-1 -1 -2 0 1 1 0 1','cool_beauty gap_charm'));

  q('交往一周年，信箱里躺着一个小包裹。你最想拆出什么？',
    o('一册双人画集，里面全是我以为对方没注意的小事。','2 -1 -1 0 0 1 0 2','creative_partner quiet_support'),
    o('一张没有目的地的车票，背面写着「敢不敢跟我走？」','0 2 1 2 0 -2 1 0 1','adventurous mysterious'),
    o('一把备用钥匙，和一份认真算过的两人生活预算。','0 0 1 1 2 2 -1','intellectual homemaker'),
    o('去年弄丢的挂件，附言「顺路找到的，别多想」。','-1 0 -2 0 0 0 0 2','tsundere devoted'));

  q('毕业季的天台上，晚风吹得有点凉。你想让这段感情保持怎样的温度？',
    o('像晒过的棉被，安稳到在一起发呆也很幸福。','2 -1 0 -1 0 2 -1 0 -1 -1','low_drama slice_of_life'),
    o('像棋逢对手，每次交锋都能看到对方藏着的新招。','-1 0 0 1 2 0 2 0 1','intellectual playful'),
    o('像并排燃烧的火焰，互相追赶着去更大的舞台。','0 2 1 1 0 -1 0 1 0 2','battle_partner passionate'),
    o('像冬夜慢慢亮起的星星，几年后还在读懂彼此。','0 -2 -1 0 0 0 -1 1 2','slow_burn introvert'));

  q('忽然被召唤到异世界，公会允许你选一位同行者。你会把后背交给谁？',
    o('永远走在最前面，连路边小村也要救下的勇者。','2 2 1 2 0 -2 0 1 0 2','leader protective battle_partner'),
    o('喜欢绕路收集无用魔法，读得懂千年前碑文的学者。','0 -2 0 0 2 -2 -1 0 2','intellectual introvert independent'),
    o('替我包好伤口，还记得在营火旁煮汤的治疗师。','2 -1 0 -1 0 1 -1 2','gentle_healer protective homemaker'),
    o('看起来吊儿郎当，危急时刻却能独自逆转局面的王牌。','-1 1 1 2 1 -1 2 0 1','playful gap_charm battle_partner'));

  q('时间在同一天循环，只有你们记得昨天。第十次清晨，你希望对方在做什么？',
    o('写满一面墙的公式，终于找到了循环的破绽。','-1 -1 0 1 2 0 -1 0 1 2','intellectual passionate'),
    o('守在我的门口，哪怕重复一百次也要阻止那场意外。','0 -1 0 1 0 -2 -1 2 2','heavy_fate devoted protective'),
    o('端来早餐，说今天先好好休息，明天再想办法。','2 -1 0 -1 0 2 0 0 -1','gentle_healer low_drama'),
    o('拎着两把吉他，邀我去车站办一场不会留痕的演唱会。','0 2 1 0 0 -1 2 0 0 1','creative_partner adventurous'));

  q('战斗结束，王都送来封赏。哪一种选择会让你觉得「果然是我喜欢的人」？',
    o('谢绝头衔，独自踏上追寻身世的远路。','-1 -1 0 1 0 -2 -1 -1 2','mysterious independent cool_beauty'),
    o('接下重建城市的责任，熬夜规划每个人的归处。','1 0 1 2 2 1 0 1 0 2','leader protective'),
    o('用全部奖金开间小店，让漂泊的伙伴随时有地方落脚。','2 0 0 0 0 2 0 1','homemaker slice_of_life'),
    o('嘴上嫌奖章太土，背地里却把我的那枚擦得锃亮。','-1 0 -2 0 0 0 1 1','tsundere gap_charm'));

  q('通往现实的门只剩一分钟就要关上。临别前，哪句话会让你一直记得？',
    o('「下次见面，我一定能比今天更坦率一点。」','0 -1 -2 -1 0 0 0 1','shy slow_burn'),
    o('「我会找到你。换多少次世界，答案都一样。」','1 1 2 1 0 -1 0 2 1 2','heavy_fate devoted'),
    o('「记得按时吃饭。还有，你的围巾戴反了。」','1 -1 0 0 0 2 2','deadpan_tease quiet_support'),
    o('「别等我，去看你想看的世界。回来交换故事吧。」','0 1 1 0 0 -1 0 -2 0 1','independent adventurous'));

  q('片尾曲响起，镜头又回到开满樱花的坡道。十年后的你们，在做什么？',
    o('拎着刚买的菜，并肩商量今晚要不要多做一道甜点。','2 -1 0 0 0 2 0 1 -1','slice_of_life homemaker low_drama'),
    o('跑向首映礼，海报上终于并排写下了我们的名字。','1 2 1 0 0 0 0 1 0 2','creative_partner passionate'),
    o('在漫长的旅途中重逢，沉默片刻，像昨天才分别。','0 -2 -1 0 0 -2 -1 1 2','heavy_fate slow_burn'),
    o('为了谁先到坡顶打赌，跑到一半又笑着拉起对方。','1 2 1 1 0 0 2','playful genki_sunshine'));
  return {questions,chapters,dimensions,labels,tags};
})();
if (typeof module !== 'undefined') module.exports = Quiz;
