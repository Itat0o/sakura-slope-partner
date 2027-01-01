const actions=[
 "把伞往她那边偏|她低头护着刚画好的稿子。你接过画袋，把伞往她那边挪了几厘米。|quiet_support creative_partner|先护住她费心画好的那一页",
 "给她留一盏灯|她又在独自赶稿。你把台灯调亮，放下热茶，轻轻带上房门。|introvert quiet_support|陪在附近，又给她专注的空间",
 "记住她的小习惯|她只提过一次喝奶茶不要冰。下次你把常温的那杯递过去，连吸管都拆好了。|slice_of_life quiet_support|记得她随口说过的小事",
 "听完再开口|她说今天过得很糟。你把手机扣在桌面上，问她想先说说，还是一起想办法。|gentle_healer low_drama|让她自己决定需要怎样的安慰",
 "替她留出退路|聚会上她越来越安静。你轻声问，要不要一起出去透口气。|shy protective|察觉她的不自在，又不让她当众为难",
 "分担晚饭|她刚系好围裙，你就洗了手，接过砧板上的土豆。“今天我给你打下手。”|homemaker slice_of_life|把一起生活的小事分着做",
 "记住她的拿手菜|她教过你一次蛋包饭。周末你照着做了一份，把最漂亮的那盘推给她。|homemaker devoted|把她教你的事认真学会",
 "一起逛超市|她在两种口味之间犹豫。你提议各挑一盒，回去一起尝。|slice_of_life playful|把普通的采购变成两个人的约会",
 "留一份热饭|她临时加班，发来一句不用等。你把汤分装好，留张纸条写上加热时间。|homemaker quiet_support|让她忙完还能吃上热饭",
 "一起收拾残局|第一次烤饼干就糊了。你咬下一口说“这块挺有个性”，挽起袖子开始洗烤盘。|deadpan_tease homemaker|用一句玩笑化解尴尬，再一起收拾",
 "把喜欢说清楚|烟花声盖住了你的话。等夜空安静下来，你看着她又说了一遍“我喜欢你”。|straightforward passionate|把喜欢清清楚楚地说出口",
 "主动约下次见面|到家后你没有猜她的心思，直接发去消息。“今天很开心，周六还想见你。”|straightforward slice_of_life|不让她靠猜测确认你的心意",
 "认真道歉|你意识到玩笑开过了头，当面告诉她自己错在哪里，也问她以后希望你怎么做。|straightforward low_drama|愿意认错，也愿意听她说出界限",
 "在人群里肯定她|有人夸你的企划，你把话筒递给她。“最精彩的点子是她想的。”|creative_partner devoted|让她的贡献被大家看见",
 "把她介绍给朋友|她第一次来你的聚会。征得同意后，你郑重地把她介绍给最好的朋友。|devoted straightforward|让她感受到自己在你生活里的位置",
 "坐到海边去|她盯着海报看了很久。你查好回程车，问她要不要趁今天去看海。|adventurous leader|把临时的心愿变成能出发的计划",
 "陪她看日出|她想拍清晨的第一束光。你带着两杯热豆浆，提前在山脚等她。|adventurous devoted|愿意为她想看的风景早起",
 "轮流选路|旅行途中遇到岔路。你把地图交给她，约好这一次跟着她的好奇心走。|independent adventurous|尊重她探索世界的方式",
 "给雨天换个玩法|野餐泡汤了。你抱起零食，提议坐电车去找城里最好吃的拉面。|genki_sunshine adventurous|在计划落空时也能找到乐趣",
 "陪她试一次|她想参加攀岩体验又有点犹豫。你报了同一场新手课，约好随时可以停。|battle_partner adventurous|愿意和她一起从零开始",
 "一起改企划|散会后她还没走。你拉过一把椅子，打开共享文档，先问她想保留哪一段。|creative_partner quiet_support|把她当成有决定权的搭档",
 "给旋律写下半句|她哼出一段没写完的副歌。你试着弹了两个和弦，等她挑喜欢的那个。|creative_partner passionate|愿意接住她没写完的灵感",
 "认真读完手稿|她把新小说发给你。你在最喜欢的两段旁写下理由，还准备了一个关于结局的问题。|creative_partner intellectual|认真读懂她花心思写下的内容",
 "陪她排练|她在后台反复卡词。你接过剧本扮演对手戏，陪她从最难的那句练起。|battle_partner passionate|在她想放弃时陪她练过难关",
 "做她的幕后搭档|她终于做好演出服。你带上针线盒和相机，问她第一张成片想在哪里拍。|creative_partner protective|连同她为爱好付出的努力一起珍惜",
 "接住她的冷笑话|她讲完笑话，全桌安静了。你一本正经地补上后半句，只有你们两个笑出了声。|deadpan_tease playful|听得懂她藏在平静语气里的幽默",
 "送一张手写券|她说最近好累。你剪了一张“免洗碗券”，背面认真写着可无限续期。|playful homemaker|把逗她开心的小把戏落到实处",
 "陪她做鬼脸|拍贴机倒数时，她突然做了个鬼脸。你马上跟上，选了最搞怪的一张放进钱包。|playful genki_sunshine|愿意陪她一起放开玩",
 "回应她的吐槽|她说你又把约会排成了工作表。你当场划掉一行，改成“陪你漫无目的地走走”。|deadpan_tease low_drama|愿意听进玩笑背后的真实想法",
 "保守她的小秘密|平时冷静的她在扭蛋机前兴奋得跳起来。你悄悄换了两枚硬币，没拿她打趣。|gap_charm cool_beauty|接纳她很少让别人看到的一面",
 "一起安静看书|她想去图书馆。你带上自己的书坐在旁边，直到闭馆才轻声问要不要一起走。|introvert slow_burn|能安心享受不必找话题的陪伴",
 "把话写在书签上|她当面不太敢聊心事。你夹进一张手写书签，告诉她准备好了再回信。|shy slow_burn|给她慢慢回应的时间",
 "陪她多走一站|她好不容易说起过去。车来了，你问她要不要沿着河边再走一会儿。|slow_burn gentle_healer|耐心听她讲完不易开口的话",
 "给她独处的周末|她想一个人待一天。你把约会改到下周，只发了一句“好好休息，想聊时我在”。|introvert independent|尊重她需要独处的节奏",
 "先问她愿不愿意|过马路时你伸出手，停在她面前。“可以牵你的手吗？”|shy straightforward|在靠近之前先听她的意愿",
 "陪她推理|电影放到一半她按了暂停。你找来纸笔，和她分别写下嫌疑人和证据。|intellectual playful|愿意和她认真玩一场脑力游戏",
 "听她反驳|她指出你计划里的漏洞。你把白板笔递过去，请她带你走一遍自己的思路。|intellectual cool_beauty|欣赏她独立而清醒的判断",
 "一起做实验|她说你的猜想没有依据。你找来材料，邀请她一起设计一个能验证的实验。|intellectual creative_partner|把意见不同变成共同探索的机会",
 "让她自己做决定|她在两份邀请间犹豫。你帮她列出利弊，把最后的选择交还给她。|independent intellectual|帮她理清选择，同时尊重她的决定",
 "请她教你|她聊起擅长的领域时眼睛亮了。你摊开笔记本，央她从最喜欢的部分讲起。|intellectual passionate|真心好奇她热爱的世界",
 "替她稳住场面|演示设备突然失灵。你接过话筒和观众互动，让她安心重新连接电脑。|protective battle_partner|遇到突发情况时主动分担压力",
 "带着备用方案|约会那天下起大雨。你已经查好附近的展馆和书店，让她挑喜欢的地方。|leader low_drama|提前做好准备，也给她留有选择",
 "支持她当队长|她提出了一个大胆的方案。你第一个举手加入，问她需要你负责哪一部分。|leader battle_partner|信任她的带领，也愿意承担自己的部分",
 "陪她守住底线|有人一再劝她做不想做的事。你站到她旁边说“她刚才已经说过不愿意了”。|protective straightforward|在她明确拒绝时坚定地支持她",
 "替她接一班岗|她总把任务往自己身上揽。你把今天的值班表推过去，指给她看你已经签好的名字。|leader quiet_support|看到她的辛苦，主动替她分担",
 "收下她的嘴硬|她坚持说布丁只是顺手买的。你没有拆穿，只笑着说“谢谢，刚好是我最喜欢的”。|tsundere gentle_healer|让她能自在地表达不熟练的关心",
 "给她留点面子|她花一晚做好的笔记却说只写了十分钟。你认真用完，第二天悄悄送她一支新笔。|tsundere quiet_support|看见藏在嘴硬背后的用心",
 "私下说声恭喜|她在台上领奖时很淡定。散场后你拿出她喜欢的小蛋糕，留给两个人庆祝。|gap_charm devoted|懂得她也会期待一点小小的庆祝",
 "接住别扭的邀请|她嘟囔着多出一张票。你笑着接过，说“太好了，其实我正想约你”。|tsundere straightforward|主动走出一步，接住她含蓄的邀请",
 "记得她也会怕|平日最镇定的她看恐怖片时抓紧了抱枕。你把灯调亮，假装是自己有点怕。|cool_beauty gap_charm|细心照顾她不愿说出口的不安",
 "赴很久以前的约|毕业那天她说想再看一次校园的樱花。几年后花开了，你寄去一张写好日期的明信片。|heavy_fate devoted|把很久以前的约定放在心上",
 "设计一场寻宝|你把她随口提过的三处街角画进地图，最后一站藏着写给她的信。|mysterious playful|给熟悉的日常藏一点惊喜",
 "保留那张车票|重逢时你翻开钱包，里面还夹着初次同行的旧车票，背面写着那天的天气。|heavy_fate slow_burn|珍惜两个人一路走来的细节",
 "等她自己讲|她说起一段往事又停住了。你把茶续满，告诉她不必现在就说出结局。|mysterious independent|愿意让她保有自己的秘密",
 "送她一张星图|她一直好奇初遇那晚的星空。你查好日期，画了一张只有你们看得懂的星图。|mysterious creative_partner|愿意为共同记忆花心思",
 "陪跑最后一圈|她还差一圈才跑完。你把水放到终点，回到她身边，跟着她的速度往前跑。|genki_sunshine battle_partner|愿意和她并肩跑到终点",
 "为她大声应援|她第一次站上舞台。你举起自制的应援牌，在她望向台下时大声喊她的名字。|genki_sunshine passionate|让她看见你为她骄傲",
 "给小事颁个奖|她终于学会了一道新菜。你用木勺当话筒，请她发表获奖感言。|genki_sunshine playful|把她的小进步也当成值得庆祝的事",
 "带她去看初雪|她说从没堆过雪人。清早你带上两副手套，发消息问她愿不愿意下楼。|genki_sunshine adventurous|想把第一份快乐分享给她",
 "和她唱完副歌|她唱到副歌时突然忘词。你跟着节拍哼起旋律，陪她笑着唱完最后一句。|passionate gentle_healer|在她紧张时给她继续下去的勇气"
];
const motives = [
 ['无声的体贴',{warmth:9,devotion:8,directness:4}],
 ['一起过日子',{domestic:9,warmth:8}],
 ['坦率表达',{directness:9,passion:8}],
 ['说走就走',{energy:9,passion:8}],
 ['并肩创作',{intellect:8,passion:9}],
 ['默契的玩笑',{playfulness:9}],
 ['慢慢靠近',{energy:4,directness:4}],
 ['交流想法',{intellect:9}],
 ['可靠的支持',{dominance:8,devotion:9}],
 ['读懂反差',{directness:4,devotion:8}],
 ['珍藏回忆',{mystery:8,devotion:9}],
 ['分享快乐',{energy:9,playfulness:8}]
];
const meanings={
quiet_support:'不声张的体贴',creative_partner:'把想法一起做出来',introvert:'自在的独处空间',slice_of_life:'平凡日常中的陪伴',gentle_healer:'温柔倾听',low_drama:'安心而平稳的关系',shy:'给害羞的人留一点余地',protective:'需要时有人站在身边',homemaker:'一起照料生活',devoted:'被坚定地放在心上',playful:'分享小小的玩笑',deadpan_tease:'一本正经的幽默',straightforward:'清楚表达心意',passionate:'为热爱全力以赴',adventurous:'一起探索新地方',leader:'在关键时刻主动承担',independent:'尊重彼此的决定',genki_sunshine:'用热情带动彼此',battle_partner:'并肩应对困难',intellectual:'有来有往地交换想法',gap_charm:'理解外表下的反差',cool_beauty:'克制的关心',slow_burn:'慢慢建立信任',tsundere:'读懂藏在嘴硬里的关心',heavy_fate:'记得跨越时间的约定',mysterious:'给彼此留一点神秘感'
};
const cards=actions.map((row,id)=>{
 const [title,body,keys,reason]=row.split('|'),group=Math.floor(id/5),[name,dims]=motives[group];
 return {id,group,title,body,reason,name,dims,tags:keys.split(' ')};
});
// A specific detail in an action can match a character's interests or story.
const signals=[
 '画笔|画稿|画室|画家|美术|插画|绘画','手稿|写作|截稿|草稿|小说|原画','口味|奶茶|习惯|偏好','倾听|心声|听完|情绪','害羞|社恐|怕生|人群',
 '厨房|切菜|做饭|家务|料理','厨艺|料理|菜谱|烹饪','逛街|采购|零食|购物','便当|加班|热饭|晚饭','烘焙|甜点|饼干|蛋糕',
 '直球|告白|花火|烟花|表白','直率|约会|坦率|主动','和好|误会|道歉|分歧','企划|幕后|点子|舞台监督','朋友|介绍|社交',
 '海边|旅行|远行|冒险','摄影|日出|相机|风景','沿途|旅途|地图|探索','美食|拉面|探险','挑战|冒险|训练',
 '企划|共创|策划|制作人','乐谱|吉他|作曲|琴手|旋律|音乐','小说|作家|文字|写作','演员|戏剧|演技|剧场|排练','缝线|服装|裁缝|摄影|布料',
 '吐槽|冷幽默|冷笑话|面无表情','家务|玩笑|恶作剧','搞怪|捉弄|笑话|活泼','吐槽|玩笑|调侃','反差|伪装|少女心|隐藏',
 '阅读|读书|图书馆|书页|书店','信件|书信|写信|文字','陪伴|心事|倾听|散步','独处|安静|休息日','羞涩|害羞|慢热|紧张',
 '侦探|推理|谜题|谜团','漏洞|辩论|逻辑|计划','实验|科学|研究|假说','选择|判断|独立','老师|教师|教练|天才',
 '舞台|演出|幕后|应变','规划|安排|计划','队长|会长|指挥|领袖','保护|守护|正义','责任|领导|队长|前辈',
 '嘴硬|傲娇|甜食','笔记|嘴硬|学习','蛋糕|甜点|庆祝','别扭|傲娇|掩饰','冷静|害怕|胆小|恐惧',
 '重逢|约定|青梅|时间','谜题|神秘|惊喜','记忆|回忆|重逢|过去','秘密|神秘|沉默','星空|星星|天文|创作',
 '运动|跑步|体育|比赛','偶像|舞台|演出|主唱','料理|夸奖|表扬','雪|冬天|元气','唱歌|歌声|主唱|乐队|歌手'
].map(pattern=>new RegExp(pattern));
function detail(c,m){
 return signals[m.id].exec([c.archetype,c.loveStyle,...c.moePoints].join(' '))?.[0];
}


function affinity(c,m){
 const pairs=Object.entries(m.dims);
 const fit=1-Math.sqrt(pairs.reduce((s,[k,v])=>s+(c.dims[k]-v)**2,0)/pairs.length)/10;
 const [a,b]=m.tags.map(t=>Number(c.canonTags.includes(t)));
 const base=.43*fit+.33*a+.24*b;
 return detail(c,m)?base+.43*(1-base):base;
}
function evaluate(c,p){
 const list=p.ids.map(i=>cards[i]);
 const weighted=list.map(m=>({m,v:affinity(c,m),w:m.id===p.star?2.5:1}));
 const positive=weighted.reduce((s,x)=>s+x.v*x.w,0)/weighted.reduce((s,x)=>s+x.w,0);
 const no=p.no||[];
 const penalty=no.reduce((sum,i)=>sum+Math.max(0,affinity(c,cards[i])-.45),0)/Math.max(2,no.length);
 const match=Math.max(0,positive-penalty*.25);
 const sorted=weighted.sort((a,b)=>b.v-a.v).map(x=>x.m);
 return {c,score:Math.round(match*100),match,best:sorted[0],sorted};
}
function reasons(r){
 const render=s=>s.replaceAll('她',r.c.gender==='male'?'他':'她');
 const seen=new Set();
 return render(r.sorted.flatMap(m=>{
 const t=m.tags.find(t=>r.c.canonTags.includes(t)&&!seen.has(t));
 const clue=detail(r.c,m);
 if(!t&&!clue)return [];
 if(clue&&!seen.has(clue)){seen.add(clue);return ['<p><b>「'+m.title+'」</b><br>你愿意'+m.reason+'。这和'+r.c.name+'的故事里提到的「'+clue+'」有关。</p>']}
 if(!t)return [];
 seen.add(t);
 return ['<p><b>「'+m.title+'」</b><br>你愿意'+m.reason+'。这和'+r.c.name+'看重的「'+meanings[t]+'」很合拍。</p>'];
 }).slice(0,2).join('')||'<p>你选择了「'+r.best.title+'」，愿意'+r.best.reason+'。你们在表达心意的方式上可能还有些不同。</p>');
}
