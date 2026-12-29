'use strict';
const assert=require('node:assert/strict');
const {questions,dimensions,chapters,tags,selfTypes}=require('../public/js/questions');
const {profile,rank}=require('../public/js/matcher');
const Letter=require('../public/js/letter');
const roster=require('../public/data/characters.json');

assert.equal(questions.length,25);
const canon=new Set(roster.flatMap(c=>c.canonTags));
assert.deepEqual(new Set(Object.keys(tags)),canon);
const selfSet=new Set(Object.keys(selfTypes));
const used=new Set();

questions.forEach(({id,chapter,scene,title,options},i)=>{
  assert.equal(id,i+1);
  assert.equal(chapter,chapters[Math.floor(i/5)]);
  assert(scene && title && new Set(options.map(o=>o.text)).size===4);
  assert.equal(options.map(o=>o.key).join(''),'ABCD');
  for(const o of options){
    assert(o.preferTags.length && Object.keys(o.dimWeights).length);
    assert(selfSet.has(o.selfType), `Invalid selfType on Q${id}`);
    assert(o.cue && o.cue.length >= 16, `Missing/short cue on Q${id}`);
    for(const [d,v] of Object.entries(o.dimWeights)) assert(dimensions.includes(d)&&Number.isFinite(v)&&o.importance[d]>0);
    for(const t of [...o.preferTags,...o.avoidTags]) assert(canon.has(t));
    o.preferTags.forEach(t=>used.add(t));
  }
});
assert.deepEqual(used,canon);
console.log('25 questions, 100 choices, selfTypes, cues & 26 canon tags validated');

let seed=20261229;
function randomChoice(max=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor((seed/4294967296)*max);
}
const wins=new Map();
const personaSeen=new Set();
for(let i=0;i<2000;i++){
  const starCount = i % 4 === 0 ? 0 : (i % 3) + 1;
  const stars = [];
  while(stars.length < starCount) {
    const qIdx = randomChoice(25);
    if(!stars.includes(qIdx)) stars.push(qIdx);
  }
  const p=profile(questions.map(()=>randomChoice(4)), stars);
  for(const d of dimensions) assert(p.U[d]>=0&&p.U[d]<=10&&p.W[d]>0);
  assert(p.persona && p.persona.title);
  personaSeen.add(p.persona.title);
  const [first]=rank(roster,p);
  assert(first.score>=54&&first.score<=99.5);
  assert(first.subScores.harmony>=50&&first.subScores.chemistry>=50&&first.subScores.affinity>=50);
  wins.set(first.c.name,(wins.get(first.c.name)||0)+1);
}
const [winner,n]=[...wins].sort((a,b)=>b[1]-a[1])[0];
console.log('2000 V2 trials (with starred weights):',wins.size,'winners, highest share',winner,n/20+'%, personas:',personaSeen.size);

// Starred question boost verification
const neutralAnswers = Array(25).fill(0);
neutralAnswers[15] = 3; // Q16-D heavy_fate + mysterious
const unstarredRank = rank(roster, profile(neutralAnswers, []), 'female');
const starredRank = rank(roster, profile(neutralAnswers, [15]), 'female');
const homuraUnstarred = unstarredRank.findIndex(r => r.c.name === '晓美焰');
const homuraStarred = starredRank.findIndex(r => r.c.name === '晓美焰');
assert(homuraStarred <= homuraUnstarred, `Expected starring Q16-D to boost 晓美焰 (${homuraUnstarred} -> ${homuraStarred})`);
console.log(`Starred dealbreaker boost verified: 晓美焰 rank #${homuraUnstarred+1} -> #${homuraStarred+1}`);

// 152-character Love Letter, Seasons & Guide verification
const sampleIdeal = profile([0,2,2,2,2, 0,1,1,1,1, 0,0,2,0,0, 1,2,1,0,0, 2,2,2,2,0], [0, 5]);
const voicesSeen = new Set();
for(const c of roster){
  const res = rank([c], sampleIdeal, 'all')[0];
  const letter = Letter.compose(res, sampleIdeal, '阿昊');
  voicesSeen.add(letter.voiceKey);
  assert(letter.salutation.includes('阿昊'), `Nickname missing for ${c.name}`);
  assert(letter.fullText.length >= 200 && letter.fullText.length <= 650, `Unexpected letter length ${letter.fullText.length} for ${c.name}`);
  assert(!/undefined|NaN|null/.test(letter.fullText), `Corrupt token in letter for ${c.name}`);
  const s = Letter.seasons(res, sampleIdeal);
  const g = Letter.guide(res);
  assert.equal(s.length, 4);
  assert.equal(g.dos.length, 3);
  assert.equal(g.donts.length, 2);
}
console.log(`All ${roster.length} character love letters, 4-season arcs & guides verified across ${voicesSeen.size} distinct canon voices`);
assert(voicesSeen.size >= 12);

// Canon persona tests
const cases=[
  ['冷面吐槽的日常创作搭档','AACCC ABBBA ACDAC CCBBA CDCCA','加藤惠|樱岛麻衣'],
  ['清冷挑剔的理性派','CAABA BDCDA BDBBC BBDDB BAADA','雪之下雪乃|牧濑红莉栖|远坂凛|猫猫'],
  ['直球阳光行动派','BBBAB CCDAB CACAD AAABC ADDDD','锦木千束|喜多川海梦|伊地知虹夏'],
  ['温柔专一的异界治愈者','BCCBD AABCC ABCDA BDAAA CBCBC','希露菲叶特|蕾姆|爱蜜莉雅'],
  ['慢热寡言的长生旅法师','DABCD BDCDA DDDCC DDBBD BACDC','芙莉莲|薇尔莉特·伊芙加登'],
  ['害羞的舞台创作者','ADDDC CBCCC ABCCD BBDAD BDDAB','后藤一里|小鞠知花|高松灯'],
  ['爱捉弄人的日常玩伴','BADCA ABDAD CCBAD CCCAB DDDCD','高木同学|一色伊吕波|周防有希'],
  ['傲娇好强的行动搭档','CBABA BCCAB CBABB BBDDC ABDCA','远坂凛|中野二乃|御坂美琴|泽村·斯宾塞·英梨梨|艾莉莎·米哈伊罗夫纳·九条'],
  ['嘴硬心软的纯情傲娇','CCBBC ACCDB ABBBA BBDBD CDCAA','伊井野弥子|五更琉璃|中野二乃|和泉纱雾'],
  ['热忱守护的勇者','BBBAB DAAAB CAADB AAABC ABBBD','辛美尔','male'],
  ['可靠的家庭指挥官','ACABA AABDB BAABA ADCCA ABBCA','劳埃德·福杰','male'],
  ['节能推理派','AAACA BBCDA BDBCC BCBDB BCACC','折木奉太郎','male'],
  ['爱开玩笑的最强队友','BBDCB DDDAD CCBAD CACBB DDBDD','五条悟','male'],
  ['反差温柔的慢热同桌','CACBC ABBCC ABCAC BDDDA CDDCA','宫村伊澄','male']
];
let passed=0;
for(const [name,answers,expected,gender='female'] of cases){
  const letters=answers.replaceAll(' ','');
  assert.match(letters,/^[ABCD]{25}$/,name+' '+letters);
  const top=rank(roster,profile([...letters].map(x=>'ABCD'.indexOf(x))),gender).slice(0,5);
  assert(top.every(r=>r.c.gender===gender));
  const names=top.map(r=>r.c.name);
  const ok=expected.split('|').some(x=>names.includes(x));
  passed+=Number(ok);
  console.log(ok?'PASS':'FAIL',name,`${top[0].score.toFixed(1)}%`,names.join(' / '));
}
console.log(`${passed}/${cases.length}`);
assert(wins.size>=120 && n<=110 && passed===cases.length);
