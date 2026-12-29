'use strict';
const Matcher = (() => {
  const {questions,dimensions,tags} = typeof module === 'undefined' ? Quiz : require('./questions');
  const moe = {
    温柔:'gentle_healer',治愈系:'gentle_healer',暖男:'gentle_healer',元气:'genki_sunshine',健气:'genki_sunshine',
    反差萌:'gap_charm',反差:'gap_charm',傲娇:'tsundere',高冷:'cool_beauty',冰美人:'cool_beauty',
    毒舌:'deadpan_tease',吐槽:'deadpan_tease',冷幽默:'deadpan_tease',冷面吐槽:'deadpan_tease',
    天才:'intellectual',优等生:'intellectual',学霸:'intellectual',推理:'intellectual',天才少女:'intellectual',
    料理:'homemaker',料理达人:'homemaker',家务:'homemaker',害羞:'shy',怕生:'shy',社恐:'shy',
    小恶魔系:'playful',捉弄高手:'playful',捉弄:'playful',独处:'introvert',寡言:'introvert',
    会长:'leader',队长:'leader',学生会长:'leader',率直:'straightforward',直率:'straightforward',
    作家:'creative_partner',插画师:'creative_partner',作词:'creative_partner',吉他手:'creative_partner',
    神秘:'mysterious',秘密:'mysterious',冒险者:'adventurous',剑士:'battle_partner',努力家:'passionate'
  };
  const map = (keys,fn) => Object.fromEntries(keys.map(k=>[k,fn(k)]));
  const tagNames = Object.keys(tags);
  const vote = (o,t) => Number(o.preferTags.includes(t)) - .5*o.avoidTags.includes(t);
  // Remove the vote expected by chance for each question. Normalize by the
  // independent-choice standard deviation so rare traits have a voice too.
  function baseline(value) {
    let mean=0, variance=0;
    for (const {options} of questions) {
      const values=options.map(value);
      const m=values.reduce((a,b)=>a+b)/4;
      mean+=m;
      variance+=values.reduce((s,x)=>s+(x-m)**2,0)/4;
    }
    return total=>(total-mean)/Math.sqrt(variance+1);
  }
  const dimScale=map(dimensions,d=>baseline(o=>o.dimWeights[d]||0));
  const tagScale=map(tagNames,t=>baseline(o=>vote(o,t)));
  function profile(answers) {
    const picks=questions.map((q,i)=>q.options[answers[i]]);
    const sum=fn=>picks.reduce((s,o)=>s+fn(o),0);
    // Inverse tanh of the Phase 1 per-axis means, centered at 5 and scaled by 4.9.
    // With neutral answers, aim for the roster's typical values on each axis.
    const prior=[.14,0,.04,.4,.44,.22,-.04,.48,.37,.54];
    const U=map(dimensions,d=>5+4.9*Math.tanh(prior[dimensions.indexOf(d)]+.57*dimScale[d](sum(o=>o.dimWeights[d]||0))));
    const W=map(dimensions,d=>1+sum(o=>o.importance[d]||0)/15+Math.abs(U[d]-5)/5);
    const counts=map(tagNames,t=>sum(o=>vote(o,t)));
    const tagScores=map(tagNames,t=>tagScale[t](counts[t]));
    const strongest=tagNames.filter(t=>counts[t]>0).sort((a,b)=>tagScores[b]-tagScores[a]);
    return {U,W,counts,tagScores,strongest,picks};
  }
  function compare({U,W,tagScores,strongest},c) {
    let err=0,weight=0,dot=0,a=0,b=0;
    for(const d of dimensions) {
      const x=U[d]-5,y=c.dims[d]-5,w=W[d];
      err+=w*(x-y)**2;
      weight+=w;
      dot+=w*x*y;
      a+=w*x*x;
      b+=w*y*y;
    }
    const rms=Math.sqrt(err/weight);
    const cosine=dot/Math.sqrt(a*b||1);
    const similarity=.52*(1-rms/10)+.48*(1+cosine)/2;
    const traits=new Set(c.canonTags);
    const extras=[...new Set(c.moePoints.map(m=>moe[m]).filter(t=>t&&!traits.has(t)))];
    const sum=list=>list.reduce((s,t)=>s+tagScores[t],0);
    const resonance=(sum(c.canonTags)+.32*sum(extras))/Math.sqrt(traits.size+.32**2*extras.length);
    const affinity=.5+.5*Math.tanh(resonance/2.5);
    const matched=strongest.filter(t=>traits.has(t)||extras.includes(t));
    const points=c.moePoints.filter(m=>matched.includes(moe[m]));
    return {c,matched,points,score:100*(.65*similarity+.35*affinity)};
  }
  function rank(characters,p,gender='all') {
    return characters.filter(c=>gender==='all'||gender===c.gender)
      .map(c=>compare(p,c)).sort((a,b)=>b.score-a.score);
  }
  const axes=['温柔治愈','元气活力','直球坦率','智识理性','日常烟火','深情羁绊'];
  const radar=d=>[.8*d.warmth+.2*d.devotion,.8*d.energy+.2*d.playfulness,
    .8*d.directness+.2*d.dominance,d.intellect,d.domestic,.7*d.devotion+.3*d.passion];
  return {profile,rank,axes,radar};
})();
if(typeof module!=='undefined') module.exports=Matcher;


