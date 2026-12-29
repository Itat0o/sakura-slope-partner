'use strict';
const Matcher = (() => {
  const {questions, dimensions, tags, selfTypes} = typeof module === 'undefined' ? Quiz : require('./questions');
  const moe = {
    温柔:'gentle_healer',治愈系:'gentle_healer',暖男:'gentle_healer',元气:'genki_sunshine',健气:'genki_sunshine',
    反差萌:'gap_charm',反差:'gap_charm',傲娇:'tsundere',高冷:'cool_beauty',冰美人:'cool_beauty',
    毒舌:'deadpan_tease',吐槽:'deadpan_tease',冷幽默:'deadpan_tease',冷面吐槽:'deadpan_tease',
    天才:'intellectual',优等生:'intellectual',学霸:'intellectual',推理:'intellectual',天才少女:'intellectual',
    料理:'homemaker',料理达人:'homemaker',家务:'homemaker',害羞:'shy',怕生:'shy',社恐:'shy',
    小恶魔系:'playful',捉弄高手:'playful',捉弄:'playful',独处:'introvert',寡言:'introvert',
    会长:'leader',队长:'leader',学生会长:'leader',率直:'straightforward',直率:'straightforward',
    作家:'creative_partner',插画师:'creative_partner',作词:'creative_partner',吉他手:'creative_partner',
    神秘:'mysterious',秘密:'mysterious',冒险者:'adventurous',剑士:'battle_partner',努力家:'passionate',
    人妻:'homemaker',圣人惠:'quiet_support',腹黑:'playful',运动系:'genki_sunshine'
  };

  const personas = {
    'hearth+wanderer': {
      title:'带着饭团的旅行家',
      badge:'随性烟火系',
      desc:'你会为一张临时买的车票心动，也惦记着路上那顿两个人一起准备的便当。'
    },
    'listener+spark': {
      title:'善听也敢说的告白家',
      badge:'坦率倾听系',
      desc:'你期待两个人都能认真听完对方的心事，也喜欢在某个平常的傍晚，忽然听到一句“好想见你”。'
    },
    'spark+rational': {
      title:'会列清单的行动派',
      badge:'明快理性系',
      desc:'你欣赏想清楚就出发的果断，也享受两个人摊开地图，把各自的小计划拼成一次约会。'
    },
    'hearth+listener': {
      title:'眷恋烟火的温柔守望者',
      badge:'日常治愈系',
      desc:'你不追求戏剧化的轰烈试探，最看重一餐热饭、一句冷暖知心的默契，总能接住身边人细微的情绪。'
    },
    'hearth+creator': {
      title:'把日常写成诗的筑巢搭档',
      badge:'温暖共创系',
      desc:'你既珍惜屋檐下的安稳烟火，也渴望和喜欢的人一起把零碎灵感变成只属于两个人的小作品。'
    },
    'hearth+rational': {
      title:'清醒踏实的生活掌灯人',
      badge:'沉稳安心系',
      desc:'你对感情抱有成熟清晰的边界感，讨厌无谓的内耗拉扯，认定一个人就会把未来规划得踏实妥帖。'
    },
    'listener+wanderer': {
      title:'静水深流的宿命倾听者',
      badge:'慢热深情系',
      desc:'你习惯安静观察、慢热靠近，却对跨越时间的羁绊与对方卸下防备后的脆弱有着极深的共情力。'
    },
    'listener+creator': {
      title:'读懂弦外之音的灵魂知己',
      badge:'细腻共鸣系',
      desc:'你能听懂未完成的旋律与欲言又止的嘴硬，比起站在聚光灯下，更享受散场后并肩打磨心意的时刻。'
    },
    'listener+rational': {
      title:'克制清醒的温柔观察家',
      badge:'知性内敛系',
      desc:'你很少把情绪大声挂在嘴边，却总能看穿别扭背后的真心，欣赏真诚、克制而经得起推敲的关系。'
    },
    'creator+spark': {
      title:'星火并肩的追梦行动派',
      badge:'热血共创系',
      desc:'你向往像两簇火焰一样并排燃烧的感情——既能大声说出喜欢，也能在奔向舞台的路上彼此照亮。'
    },
    'creator+rational': {
      title:'雕琢真物的理想合伙人',
      badge:'智识共创系',
      desc:'你着迷于认真专注时的灵魂碰撞，哪怕争辩到天黑也不愿敷衍，期待一位能棋逢对手的创作搭档。'
    },
    'creator+wanderer': {
      title:'浪漫不羁的故事捕手',
      badge:'奇想文艺系',
      desc:'你讨厌一眼望到头的枯燥模板，总想和特别的人把雨天、车站与漫长旅途都过成独一无二的电影。'
    },
    'spark+hearth': {
      title:'直球坦率的暖阳恋人',
      badge:'明朗治愈系',
      desc:'你喜欢把想念与在乎清清楚楚说出口，既能大大方方牵起对方的手，也能把平凡小日子过得热气腾腾。'
    },
    'spark+wanderer': {
      title:'迎风奔跑的破冰冒险家',
      badge:'自由元气系',
      desc:'你永远保留着说走就走的勇气与少年气，最合拍的是那个能陪你临时改道看烟花、也能把后背交给彼此的人。'
    },
    'rational+wanderer': {
      title:'独立浪漫的星夜同行者',
      badge:'留白智识系',
      desc:'你珍视各自独立的精神旷野，不靠黏腻绑定确认安全感，却会为棋逢对手的默契与远方重逢心动不已。'
    }
  };
  const fallbackPersona = {
    title:'澄澈真诚的坡道旅人',
    badge:'均衡共鸣系',
    desc:'你在感性陪伴与独立空间之间保持着舒服的平衡，既懂得欣赏平淡日常的幽默，也不吝惜关键时刻的真心。'
  };

  const map = (keys,fn) => Object.fromEntries(keys.map(k=>[k,fn(k)]));
  const clamp = (lo,hi,x) => Math.max(lo,Math.min(hi,x));
  const tagNames = Object.keys(tags);
  const selfKeys = Object.keys(selfTypes);
  const harmonyDims = ['domestic','playfulness','passion','devotion','mystery'];
  const chemistryDims = ['warmth','energy','directness','dominance','intellect'];
  const vote = (o,t) => Number(o.preferTags.includes(t)) - .55*Number(o.avoidTags.includes(t));

  // A starred question changes its own contribution to the expected value
  // and variance. A star on an unrelated question should not change a tag.
  const starWeight = 2.2;
  function baseline(value) {
    const stats = questions.map(({options}) => {
      const values = options.map(value);
      const mean = values.reduce((a,b)=>a+b,0)/values.length;
      const variance = values.reduce((s,x)=>s+(x-mean)**2,0)/values.length;
      return {mean, variance};
    });
    const mean = stats.reduce((s,q)=>s+q.mean,0);
    const variance = stats.reduce((s,q)=>s+q.variance,0);
    return (total, stars) => {
      let weightedMean=mean, weightedVariance=variance;
      for(const i of stars) {
        weightedMean += (starWeight-1)*stats[i].mean;
        weightedVariance += (starWeight**2-1)*stats[i].variance;
      }
      return (total-weightedMean)/Math.sqrt(weightedVariance+1);
    };
  }
  const dimScale = map(dimensions, d => baseline(o => o.dimWeights[d]||0));
  const tagScale = map(tagNames, t => baseline(o => vote(o,t)));

  // The number of opportunities to select a persona differs across the quiz.
  const selfScale = map(selfKeys, k => baseline(o => +(o.selfType === k)));
  function inferPersona(selfScores, stars) {
    const evidence = map(selfKeys, k => selfScale[k](selfScores[k],stars));
    const ranked = [...selfKeys].sort((a,b) => evidence[b] - evidence[a]);
    const [a,b] = ranked;
    const key1 = `${a}+${b}`, key2 = `${b}+${a}`;
    const found = personas[key1] || personas[key2] || fallbackPersona;
    return {...found, primary:a, secondary:b, scores:selfScores};
  }

  // A monotone display scale keeps the order of close matches. Scores are
  // indices for this quiz, not probabilities or a psychological assessment.
  function calibrate(raw) {
    return 54 + 45.4 * Math.pow(clamp(0,1,raw/100), 1.08);
  }
  function calibrateSub(raw01) {
    return Math.round(50 + 49 * clamp(0,1,raw01));
  }

  function profile(answers, starred=[]) {
    const valid = Array.isArray(starred) ? starred.filter(i=>Number.isInteger(i) && i>=0 && i<questions.length) : [];
    const starredIndices = [...new Set(valid)].slice(0,3).sort((a,b)=>a-b);
    const picks = questions.map((q,i) => q.options[answers[i]]);
    const weights = picks.map((_,i) => starredIndices.includes(i) ? starWeight : 1);
    const meanWeight = weights.reduce((a,b)=>a+b,0) / questions.length;
    const sum = fn => picks.reduce((s,o,i) => s + weights[i]*fn(o,i), 0);

    const prior = [.14, 0, .04, .4, .44, .22, -.04, .48, .37, .54];
    const U = map(dimensions, d => 5 + 4.9*Math.tanh(prior[dimensions.indexOf(d)] + .57*dimScale[d](sum(o=>o.dimWeights[d]||0), starredIndices)));
    const W = map(dimensions, d => 1 + sum(o=>o.importance[d]||0)/(15*meanWeight) + Math.abs(U[d]-5)/5);

    const preferCounts = map(tagNames, t => sum(o => o.preferTags.includes(t)?1:0));
    const avoidCounts = map(tagNames, t => sum(o => o.avoidTags.includes(t)?1:0));
    const counts = map(tagNames, t => preferCounts[t] - .55*avoidCounts[t]);
    const tagScores = map(tagNames, t => tagScale[t](counts[t], starredIndices));
    const vetoed = tagNames.filter(t => avoidCounts[t] >= 1.8 && preferCounts[t] === 0);
    const strongest = tagNames.filter(t => counts[t] > 0 && tagScores[t] > 0).sort((a,b) => tagScores[b] - tagScores[a]);

    const selfScores = map(selfKeys, k => sum(o => o.selfType===k ? 1 : 0));
    const persona = inferPersona(selfScores, starredIndices);

    return {U, W, counts, preferCounts, avoidCounts, tagScores, vetoed, strongest, picks, answers:[...answers], starred:starredIndices, persona};
  }

  function axisSim(U, W, dims, subset) {
    let err=0, weight=0, dot=0, a=0, b=0;
    for (const d of subset) {
      const x=U[d]-5, y=dims[d]-5, w=W[d];
      err += w*(x-y)**2;
      weight += w;
      dot += w*x*y;
      a += w*x*x;
      b += w*y*y;
    }
    const rms = Math.sqrt(err / (weight||1));
    const cosine = dot / Math.sqrt(a*b || 1);
    return .52*(1 - rms/10) + .48*(1 + cosine)/2;
  }

  function compare(p, c) {
    const {U, W, tagScores, vetoed=[], strongest} = p;
    const similarity = axisSim(U, W, c.dims, dimensions);
    const harmonyRaw = axisSim(U, W, c.dims, harmonyDims);
    const chemistryRaw = axisSim(U, W, c.dims, chemistryDims);

    const traits = new Set(c.canonTags);
    const extras = [...new Set(c.moePoints.map(m=>moe[m]).filter(t=>t&&!traits.has(t)))];
    const sum = list => list.reduce((s,t) => s + tagScores[t], 0);
    const vetoHits = vetoed.filter(t => traits.has(t)).length;
    const resonance = (sum(c.canonTags) + .34*sum(extras)) / Math.sqrt(traits.size + .34**2*extras.length) - vetoHits*0.55;
    const affinity = .5 + .5*Math.tanh(resonance / 2.4);

    const matched = strongest.filter(t => traits.has(t) || extras.includes(t));
    const points = c.moePoints.filter(m => matched.includes(moe[m]));
    const rawScore = 100*(.58*similarity + .42*affinity) - vetoHits*2.2;
    const score = calibrate(rawScore);
    const subScores = {
      harmony: calibrateSub(harmonyRaw),
      chemistry: calibrateSub(chemistryRaw),
      affinity: calibrateSub(affinity)
    };
    return {c, matched, points, rawScore, score, subScores, vetoHits};
  }

  function rank(characters, p, gender='all') {
    return characters.filter(c => gender==='all' || gender===c.gender)
      .map(c => compare(p, c)).sort((a,b) => b.rawScore - a.rawScore);
  }

  const axes = ['温柔治愈','元气活力','直球坦率','智识理性','日常烟火','深情羁绊'];
  const radar = d => [
    .8*d.warmth + .2*d.devotion,
    .8*d.energy + .2*d.playfulness,
    .8*d.directness + .2*d.dominance,
    d.intellect,
    d.domestic,
    .7*d.devotion + .3*d.passion
  ];

  // Each row is a scene number followed by A/B/C/D preferences. The ends of
  // a scale describe different wishes, not a judgement of the person answering.
  // The six readings reuse evidence already in the quiz. They're deliberately
  // separate from character ranking so choices don't count twice.
  const styles=[
    {
      key:'comfort',label:'情绪安抚',low:'痛快释放',high:'慢慢平复',
      scenes:[[10,0,1,1,-2],[11,-1,0,-2,2],[12,-1,2,0,-1],[13,-1,1,-2,2],[14,-2,0,1,1],[15,2,-1,-1,0]],
      lines:['情绪攒了一整天，你希望有人陪你痛快说出来，或一起做件能笑出声的事。','你想给情绪一点出口，也希望有人在热闹过去后多陪你一会儿。','失落时，你更喜欢有人在旁边等一等，等你自己想开口。'],
      together:['遇到烦心事，你们都喜欢先找个出口，哪怕只是一起跑两圈。','你们都给倾诉和沉默留了余地，想说的时候有人听，想静一静也有人在。','你们都倾向先安顿情绪，再慢慢把事情讲清楚。'],
      tips:['到空旷处走走，各自说一件今天最想吐槽的事，约好先不急着给建议。','下次有人低落时，先问一句「想聊聊，还是我坐在这里陪你？」','找个能看落日的地方安静坐一会儿，等彼此放松下来再聊近况。'],
      bridge:'有人烦心时，先问「要不要现在讲？」如果想缓一会儿，就一起约好再聊的时间。'
    },
    {
      key:'initiative',label:'主动程度',low:'一起商量',high:'对方带头',
      scenes:[[3,1,-1,0,1],[4,2,-2,-1,-1],[7,1,-2,2,-1],[9,0,0,-1,2],[11,0,1,2,-1],[14,2,1,-1,-2],[16,2,0,-1,-1],[23,1,2,-1,-1]],
      lines:['哪怕只是周末去哪儿，你也想把两个人的想法都放进计划里。','你享受有人先抛出点子，也喜欢自己接过来把细节补齐。','你容易被主动迈出第一步的人打动，最好连见面的地点都想好了。'],
      together:['你们都喜欢一起商量，约会从挑选目的地时就开始了。','你们都喜欢有人开个头，再一起把计划补完整。','你们都喜欢对方主动发出邀请，也许都在等那条消息。'],
      tips:['各自写下两个想去的地方，一起圈出下次的目的地。','一人选街区，一人挑店，把下半天留给临时冒出的点子。','轮流当一天向导，这周由一人发出邀请，下周换另一人。'],
      bridge:'一人先提两个想去的地方，另一人可以选，也可以加上自己的第三个选项。'
    },
    {
      key:'space',label:'个人空间',low:'结伴行动',high:'各自专注',
      scenes:[[4,-1,-1,1,0],[6,-1,-1,2,0],[10,-2,2,0,0],[12,-1,1,0,0],[14,-1,-1,0,2],[18,-2,0,2,1],[20,0,0,0,2]],
      lines:['一起做点小事就很幸福，买菜、剪片或走一段回家的路都算约会。','你想和对方分享一天里有意思的部分，也想留一点自己的时间。','你喜欢两个人都能沉浸在自己的世界里，再带着新故事回来相见。'],
      together:['你们都喜欢并肩做事，平常的小任务也可以变成约会。','你们都想在一起行动和独处之间留些弹性。','你们都重视自己的节奏，隔着一张桌子各忙各的也能很自在。'],
      tips:['一起做份便当，一人管主菜，一人负责配菜和装盒。','去趟书店，分头挑一本书，再坐下来念给对方最喜欢的那段。','留半天各自做喜欢的事，晚饭时交换今天最想给对方看的一样东西。'],
      bridge:'把周末分成两段，先各自专注一件事，再约一顿不看手机的晚饭。'
    },
    {
      key:'communication',label:'沟通方式',low:'行动传意',high:'直接表达',
      scenes:[[2,2,-2,1,0],[5,-1,0,0,2],[10,2,0,-2,0],[12,2,1,-2,-1],[16,2,-1,0,-2],[17,2,-1,-2,-1],[19,0,1,-2,-2],[20,2,0,0,0]],
      lines:['你更容易记住对方悄悄为你留的饭，或随手替你挑走的忌口菜。','你喜欢从行动里发现心意，遇到重要的事也想听到一句明白话。','直说想念、坦白委屈，能让你少一点猜测，多一点安心。'],
      together:['你们都容易从细微的行动里读出心意。','你们都在意说出口的话，也会留意悄悄为彼此做的小事。','你们都欣赏坦率，喜欢把心意清清楚楚说给对方听。'],
      tips:['准备一件对方随口提过的小东西，再写张便签讲讲你是怎么记住的。','一起选一首歌，听完后讲讲它让你想到对方的哪个瞬间。','散步时轮流把「我最近很开心，因为你……」这句话说完。'],
      bridge:'下次做了贴心的小事，也把背后的心意说出来，让喜欢听明白话的人接得住。'
    },
    {
      key:'security',label:'安心来源',low:'默契信任',high:'明确回应',
      scenes:[[9,-2,1,-1,1],[10,2,-2,0,1],[11,1,1,0,-2],[14,2,0,0,-2],[15,-2,2,-1,1],[16,2,0,-2,-1],[17,2,0,-2,-1],[18,2,0,-2,-1]],
      lines:['你看重长期积累的默契，忙起来时也希望彼此放心去做自己的事。','日常里你愿意给彼此信任，遇到重要的选择时也盼着一句明确的回应。','能等到约好的电话、听见坚定的选择，会让你特别踏实。'],
      together:['你们都欣赏彼此信任的轻松感，忙一点也愿意给对方时间。','你们都珍惜平日的默契和关键时刻的一句确认。','你们都重视有回应的约定，及时说一声会让彼此更踏实。'],
      tips:['各自安排忙碌的一周，只留一个双方都期待的时间碰头。','约好特别忙时发个简短信号，闲下来再慢慢讲完今天的故事。','道别前先约好下一次见面，临时有变就尽早告诉对方。'],
      bridge:'提前说好忙碌时多久联系一次，让需要回应的人有盼头，也给需要安静的人留出时间。'
    },
    {
      key:'values',label:'生活重心',low:'经营日常',high:'探索成长',
      scenes:[[6,-2,1,0,2],[8,1,0,-2,2],[9,-2,-1,0,2],[15,-2,0,0,1],[20,0,-1,2,0],[21,-2,2,1,2],[22,2,-2,1,0],[24,-2,-1,1,1],[25,-2,0,2,0]],
      lines:['你向往的是一起过好普通的一天，回家有灯，桌上有两副碗筷。','你愿意和对方把小日子过稳，也想偶尔偏离熟悉的路线。','一起解锁陌生的风景，或为同一个梦想忙到深夜，会让你觉得心在靠近。'],
      together:['你们都喜欢认真过日子，连晚饭多做一道什么菜都值得商量。','你们都欣赏熟悉日子里偶尔冒出的小惊喜。','你们都向往一起看新风景，也喜欢并肩试试没做过的事。'],
      tips:['一起逛菜场，各挑一道小时候爱吃的菜，晚饭时交换背后的故事。','在常去的街区找一家没尝过的小店，吃完沿熟悉的路散步。','挑一个都没去过的街区，给彼此拍一张可以印成明信片的照片。'],
      bridge:'把一次小冒险放进熟悉的日常，比如用新买的陌生食材做一顿家常饭。'
    }
  ];
  const band=value=>value<40?0:value>60?2:1;
  function style({picks,starred=[]}){
    return styles.map(({key,label,low,high,scenes,lines})=>{
      let sum=0,min=0,max=0,neutral=0;
      for(const [id,...ratings] of scenes){
        const w = starred.includes(id-1) ? starWeight : 1;
        sum+=w*ratings['ABCD'.indexOf(picks[id-1].key)];
        neutral+=w*ratings.reduce((total,x)=>total+x,0)/ratings.length;
        min+=w*Math.min(...ratings);
        max+=w*Math.max(...ratings);
      }
      // Balance the midpoint even if one side has more options in a scene.
      const range=sum<neutral ? neutral-min : max-neutral;
      const value=Math.round(50+50*(sum-neutral)/range);
      return {key,label,value,low,high,text:lines[band(value)]};
    });
  }
  function duo(a,b){
    const first=style(a), second=style(b);
    const pairs=first.map(({value},i)=>{
      const other=second[i].value;
      return {config:styles[i],gap:Math.abs(value-other),avg:(value+other)/2,
        shared:band(value)===band(other)};
    }).sort((x,y)=>x.gap-y.gap||Math.abs(y.avg-50)-Math.abs(x.avg-50));
    const same=a.picks.map((p,i)=>p.key===b.picks[i].key?i:-1).filter(i=>i>=0);
    const distance=Math.sqrt(pairs.reduce((sum,p)=>sum+(p.gap/100)**2,0)/pairs.length);
    const score=Math.round(100*(.60*(1-distance)+.40*same.length/questions.length));
    const common=[];
    // Prefer a concrete scene, then a shared tendency on a separate axis.
    const weight = i => Number(a.starred?.includes(i)) + Number(b.starred?.includes(i));
    const scene=[11,5,24,10,15,6,18,4,3,19,16,9,12,14,22,7,2,8,0,1,13,17,20,21,23]
      .filter(i=>same.includes(i)).sort((i,j)=>weight(j)-weight(i))[0];
    if(scene!==undefined) common.push('第 '+(scene+1)+' 题「'+questions[scene].scene+'」，你们都选了“'+a.picks[scene].text+'”。');
    for(const {config,shared,avg} of [...pairs].sort((x,y)=>Number(y.shared)-Number(x.shared))){
      if(common.length===2) break;
      if(shared) common.push(config.together[band(avg)]);
      else common.push('聊到'+config.label+'，可以一起想想，什么时候更想要「'+config.low+'」，什么时候更喜欢「'+config.high+'」？');
    }
    const tips=pairs.slice(-2).reverse().map(({config,gap,avg})=>
      gap>20?config.bridge:config.tips[band(avg)]);
    return {score,common,tips,sameCount:same.length};
  }
  return {profile, compare, rank, axes, radar, personas, style, duo};
})();
if (typeof module !== 'undefined') module.exports = Matcher;
