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

  function baseline(value) {
    let mean=0, variance=0;
    for (const {options} of questions) {
      const values=options.map(value);
      const m=values.reduce((a,b)=>a+b)/4;
      mean+=m;
      variance+=values.reduce((s,x)=>s+(x-m)**2,0)/4;
    }
    return (total, weightScale=1) => (total - mean*weightScale) / Math.sqrt(variance*(weightScale**2) + 1);
  }
  const dimScale = map(dimensions, d => baseline(o => o.dimWeights[d]||0));
  const tagScale = map(tagNames, t => baseline(o => vote(o,t)));

  function inferPersona(selfScores) {
    const ranked = [...selfKeys].sort((a,b) => selfScores[b] - selfScores[a]);
    const [a,b] = ranked;
    const key1 = `${a}+${b}`, key2 = `${b}+${a}`;
    const found = personas[key1] || personas[key2] || fallbackPersona;
    return {...found, primary:a, secondary:b, scores:selfScores};
  }

  function calibrate(raw) {
    return clamp(54, 98.9, 50 + 49.5 * Math.tanh((raw - 43.5) / 26.2));
  }
  function calibrateSub(raw01, center=0.40, spread=0.27) {
    return Math.round(clamp(56, 99, 49 + 50 * Math.tanh((raw01 - center) / spread)));
  }

  function profile(answers, starred=[]) {
    const starSet = new Set((starred||[]).filter(i => Number.isInteger(i) && i>=0 && i<questions.length).slice(0,3));
    const picks = questions.map((q,i) => questions[i].options[answers[i]]);
    const weights = picks.map((_,i) => starSet.has(i) ? 2.2 : 1);
    const meanWeight = weights.reduce((a,b)=>a+b,0) / questions.length;
    const sum = fn => picks.reduce((s,o,i) => s + weights[i]*fn(o,i), 0);

    const prior = [.14, 0, .04, .4, .44, .22, -.04, .48, .37, .54];
    const U = map(dimensions, d => 5 + 4.9*Math.tanh(prior[dimensions.indexOf(d)] + .57*dimScale[d](sum(o=>o.dimWeights[d]||0), meanWeight)));
    const W = map(dimensions, d => 1 + sum(o=>o.importance[d]||0)/(15*meanWeight) + Math.abs(U[d]-5)/5);

    const preferCounts = map(tagNames, t => sum(o => o.preferTags.includes(t)?1:0));
    const avoidCounts = map(tagNames, t => sum(o => o.avoidTags.includes(t)?1:0));
    const counts = map(tagNames, t => preferCounts[t] - .55*avoidCounts[t]);
    const tagScores = map(tagNames, t => tagScale[t](counts[t], meanWeight));
    const vetoed = tagNames.filter(t => avoidCounts[t] >= 2.2 && preferCounts[t] === 0);
    const strongest = tagNames.filter(t => preferCounts[t] > 0).sort((a,b) => tagScores[b] - tagScores[a]);

    const selfScores = map(selfKeys, k => sum(o => o.selfType===k ? 1 : 0));
    const persona = inferPersona(selfScores);
    const starredIndices = [...starSet].sort((a,b)=>a-b);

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
    const resonance = (sum(c.canonTags) + .34*sum(extras)) / Math.sqrt(traits.size + .34**2*extras.length) - vetoHits*0.42;
    const affinity = .5 + .5*Math.tanh(resonance / 2.45);

    const matched = strongest.filter(t => traits.has(t) || extras.includes(t));
    const points = c.moePoints.filter(m => matched.includes(moe[m]));
    const rawScore = 100*(.64*similarity + .36*affinity) - vetoHits*1.8;
    const score = calibrate(rawScore);
    const subScores = {
      harmony: calibrateSub(harmonyRaw, 0.42, 0.25),
      chemistry: calibrateSub(chemistryRaw, 0.42, 0.25),
      affinity: calibrateSub(affinity, 0.39, 0.26)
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

  return {profile, compare, rank, axes, radar, personas};
})();
if (typeof module !== 'undefined') module.exports = Matcher;
