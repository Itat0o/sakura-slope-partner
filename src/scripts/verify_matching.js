'use strict';
const assert=require('node:assert/strict');
const {questions,dimensions,chapters,tags}=require('../public/js/questions');
const {profile,rank}=require('../public/js/matcher');
const roster=require('../public/data/characters.json');
assert.equal(questions.length,25);
const canon=new Set(roster.flatMap(c=>c.canonTags));
assert.deepEqual(new Set(Object.keys(tags)),canon);
const used=new Set();
questions.forEach(({id,chapter,title,options},i)=>{
  assert.equal(id,i+1);
  assert.equal(chapter,chapters[Math.floor(i/5)]);
  assert(title && new Set(options.map(o=>o.text)).size===4);
  assert.equal(options.map(o=>o.key).join(''),'ABCD');
  for(const o of options){
    assert(o.preferTags.length && Object.keys(o.dimWeights).length);
    for(const [d,v] of Object.entries(o.dimWeights)) assert(dimensions.includes(d)&&Number.isFinite(v)&&o.importance[d]>0);
    for(const t of [...o.preferTags,...o.avoidTags]) assert(canon.has(t));
    o.preferTags.forEach(t=>used.add(t));
  }
});
assert.deepEqual(used,canon);
console.log('25 questions, 100 choices, 26 canon tags validated');
let seed=20261229;
function randomChoice(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed>>>30;
}
const wins=new Map();
for(let i=0;i<2000;i++){
  const p=profile(questions.map(randomChoice));
  for(const d of dimensions) assert(p.U[d]>=0&&p.U[d]<=10&&p.W[d]>0);
  const [first]=rank(roster,p);
  assert(first.score>=0&&first.score<=100);
  wins.set(first.c.name,(wins.get(first.c.name)||0)+1);
}
const [winner,n]=[...wins].sort((a,b)=>b[1]-a[1])[0];
console.log('2000 all-gender trials:',wins.size,'winners, highest share',winner,n/20+'%');

// Hand-authored choices, grouped by chapter. No character data enters the answers.
const cases=[
  ['冷面吐槽的日常创作搭档','AACCC ABBBA ACDAC CCBBA CDCCA','加藤惠|樱岛麻衣'],
  ['清冷挑剔的理性派','CAABA BDCDA BDBBC BBDDB BAADA','雪之下雪乃|牧濑红莉栖|远坂凛'],
  ['直球阳光行动派','BBBAB CCDAB CACAD AAABC ADDDD','锦木千束|喜多川海梦|伊地知虹夏'],
  ['温柔专一的异界治愈者','BCCBD AABCC ABCDA BDAAA CBCBC','希露菲叶特|蕾姆|爱蜜莉雅'],
  ['慢热寡言的长生旅法师','DABCD BDCDA DDDCC DDBBD BACDC','芙莉莲|薇尔莉特·伊芙加登'],
  ['害羞的舞台创作者','ADDDC CBCCC ABCCD BBDAD BDDAB','后藤一里|小鞠知花|高松灯'],
  ['爱捉弄人的日常玩伴','BADCA ABDAD CCBAD CCCAB DDDCD','高木同学|一色伊吕波|周防有希'],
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
  console.log(ok?'PASS':'FAIL',name,names.join(' / '));
}
console.log(passed+'/12');
assert(wins.size>=75 && n<=120 && passed===12);
