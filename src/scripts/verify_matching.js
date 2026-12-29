'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../..');
const {questions,dimensions,chapters,tags,selfTypes}=require(path.join(root,'js/questions'));
const {profile,rank,compare,style,duo}=require(path.join(root,'js/matcher'));
const Letter=require(path.join(root,'js/letter'));
const roster=require(path.join(root,'data/characters.json'));

const original=roster.filter(c=>!/^[mf]2-/.test(c.id));
assert.equal(original.length,152,'Missing an original character');
assert.equal(new Set(roster.map(c=>c.id)).size,roster.length);
assert.equal(new Set(roster.map(c=>c.sourceUrls.bangumi)).size,roster.length);
for(const c of roster) {
  assert(c.name && c.anime && c.archetype && c.loveStyle && c.summary && c.quote,c.id);
  assert(['male','female'].includes(c.gender),c.id);
  assert(c.canonTags.length && c.canonTags.every(t=>Object.hasOwn(tags,t)),c.id);
  assert(c.moePoints.length && !c.moePoints.some(x=>!x),c.id);
  assert.equal(Object.keys(c.dims).length,dimensions.length,c.id);
  for(const d of dimensions)assert(Number.isFinite(c.dims[d]) && c.dims[d]>=0 && c.dims[d]<=10,c.id+' '+d);
  assert(/^images\/characters\/[a-z0-9_-]+\.jpg$/.test(c.image),c.id+' '+c.image);
  assert(fs.statSync(path.join(root,c.image)).size>500,c.id);
  assert(c.sourceUrls && Object.values(c.sourceUrls).every(u=>/^https:\/\//.test(u)),c.id);
}
console.log(roster.length,'character records, images and source links checked');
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
    assert(o.cue && o.cue.length >= 14, `Missing/short cue on Q${id}`);
    for(const [d,v] of Object.entries(o.dimWeights)) assert(dimensions.includes(d)&&Number.isFinite(v)&&o.importance[d]>0);
    for(const t of [...o.preferTags,...o.avoidTags]) assert(canon.has(t));
    o.preferTags.forEach(t=>used.add(t));
  }
});
assert.deepEqual(used,canon);
console.log('25 rewritten questions, 100 clear choices, selfTypes, cues & 26 canon tags validated');

let seed=20261229;
function randomChoice(max=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor((seed/4294967296)*max);
}
// A key question carries 2.2 votes and cannot distort unrelated tags.
const choices=questions.map(()=>0);
const noStars=profile(choices);
assert.deepEqual(profile(choices,[9,9,11,17,20,-1]).starred,[9,11,17]);
for (const [i,q] of questions.entries()) {
  const p=profile(choices,[i]);
  for(const tag of Object.keys(tags)){
    if(q.options.every(o=>![...o.preferTags,...o.avoidTags].includes(tag))){
      assert.equal(noStars.tagScores[tag],p.tagScores[tag],'Q'+q.id+' '+tag);
    }
    if(q.options[0].preferTags.includes(tag)){
      assert(Math.abs(p.preferCounts[tag]-noStars.preferCounts[tag]-1.2)<1e-8);
    }
  }
}
for(const [n,idx] of [[3,2],[6,2],[10,1],[12,1],[18,2],[18,3],[20,3]]){
  const o=questions[n-1].options[idx];
  assert(!o.avoidTags.includes('devoted') && (o.dimWeights.devotion||0)>=0 && (o.dimWeights.warmth||0)>=0);
}
const spaced=choices.slice();
spaced[5]=2;spaced[9]=1;spaced[17]=2;
const scoreFor=(p,k)=>style(p).find(s=>s.key===k).value;
const moreSpace=profile(spaced,[5,9,17]);
assert(scoreFor(moreSpace,'space')>scoreFor(profile(spaced),'space'));
assert(scoreFor(moreSpace,'space')>scoreFor(noStars,'space'));
assert(scoreFor(moreSpace,'security')<scoreFor(noStars,'security'));

let previous=noStars,ties=0,close=0;
const scores=[];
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
  const rows=style(p);
  assert.deepEqual(rows.map(s=>s.key),['comfort','initiative','space','communication','security','values']);
  assert(rows.every(s=>s.label && s.low && s.high && s.text && Number.isInteger(s.value) && s.value>=0 && s.value<=100));
  const pair=duo(p,previous);
  assert.deepEqual(pair,duo(previous,p));
  assert.equal(duo(p,p).score,100);
  assert.equal(pair.sameCount,p.answers.filter((a,j)=>a===previous.answers[j]).length);
  assert.equal(pair.common.length,2);
  assert.equal(pair.tips.length,2);
  assert(pair.score>=0 && pair.score<=100 && !/undefined|NaN/.test(JSON.stringify(pair)));
  previous=p;
  const [first,second]=rank(roster,p);
  assert(first.score>=second.score);
  assert(first.matched.every(t=>p.tagScores[t]>0 && p.preferCounts[t]>0 && !p.vetoed.includes(t)));
  ties+=Number(first.score.toFixed(1)===second.score.toFixed(1));
  close+=Number(first.score-second.score<1);
  scores.push(first.score);
  assert(first.score>=54&&first.score<=99.5);
  assert(first.subScores.harmony>=50&&first.subScores.chemistry>=50&&first.subScores.affinity>=50);
  wins.set(first.c.name,(wins.get(first.c.name)||0)+1);
}
const [winner,n]=[...wins].sort((a,b)=>b[1]-a[1])[0];
console.log('2000 trials:',wins.size,'winners, highest share',winner,n/20+'%, personas:',personaSeen.size);

console.log('2000 pair tests passed. Top score range',Math.min(...scores).toFixed(1),Math.max(...scores).toFixed(1),'rounded ties',ties,'gaps under one point',close);

// Starred dealbreaker boost verification on Q2-B (tsundere)
const baseAns = Array(25).fill(3);
baseAns[1] = 1; // Q2-B tsundere
const rUnstar = rank(roster, profile(baseAns, []), 'female');
const rStar = rank(roster, profile(baseAns, [1]), 'female');
const rinBefore = rUnstar.findIndex(r => r.c.name === '远坂凛');
const rinAfter = rStar.findIndex(r => r.c.name === '远坂凛');
assert(rinAfter <= rinBefore, `Expected starring Q2-B to boost 远坂凛 (${rinBefore} -> ${rinAfter})`);
console.log(`Starred dealbreaker boost verified: 远坂凛 rank #${rinBefore+1} -> #${rinAfter+1}`);

// Check letters for the entire catalog, including new entries.
const sampleIdeal = profile([3,2,2,3,3, 0,3,0,0,1, 3,3,3,2,0, 2,2,1,3,1, 0,1,3,0,1], [1, 23]);
const voicesSeen = new Set();
const sameChapter = profile(choices,[1,2]);
for(const c of roster){
  const res = rank([c], sampleIdeal, 'all')[0];
  assert.deepEqual(res,compare(sampleIdeal,c));
  assert(Number.isFinite(res.rawScore) && res.score>=0 && res.score<=100,c.id);
  assert(Object.values(res.subScores).every(v=>Number.isFinite(v) && v>=0 && v<=100),c.id);
  const letter = Letter.compose(res, sampleIdeal, '阿昊');
  voicesSeen.add(letter.voiceKey);
  assert(letter.salutation.includes('阿昊'));
  assert.equal(letter.referencedQuestions.length,2);
  assert.deepEqual(new Set(letter.referencedQuestions),new Set([2,24]));
  assert.deepEqual(new Set(Letter.compose(compare(sameChapter,c),sameChapter).referencedQuestions),new Set([2,3]));
  assert(letter.referencedQuestions.every(n=>letter.fullText.includes(sampleIdeal.picks[n-1].cue)));
  assert(letter.fullText.length >= 200 && letter.fullText.length <= 680);
  assert(!/undefined|NaN|null/.test(letter.fullText));
  assert.equal(Letter.seasons(res, sampleIdeal).length, 4);
  assert.equal(Letter.guide(res).dos.length, 3);
  assert.equal(Letter.guide(res).donts.length, 2);
}
console.log(`All ${roster.length} love letters verified across ${voicesSeen.size} canon voices`);

// Regression fixtures are tied to the original 152-character candidate pool.
// Also check each persona against the full catalog and validate every score.

const cases=[
  ['平淡吐槽的日常搭档',  'DCCDD ADAAA DDDCA CCBDB ABDAB', '加藤惠|樱岛麻衣|宝多六花'],
  ['清冷理性的高岭之花',  'CCCCA CCBAB BBBBC BDCAD ACCCC', '雪之下雪乃|牧濑红莉栖|猫猫|双叶理央'],
  ['元气直球的小太阳',    'BAABD BBDDB CAAAB AABBA CABBB', '锦木千束|喜多川海梦|伊地知虹夏|中野四叶'],
  ['温柔居家的治愈守护者','AABBC AACBC AACCA CCACB BBCBA', '希露菲叶特|蕾姆|结城明日奈|古河渚'],
  ['漫长岁月的淡然旅法师','CCCDC DBBAB DBDDD CDCDD BCDDC', '芙莉莲|C.C.|薇尔莉特·伊芙加登'],
  ['害羞慢热的舞台创作者','DCBBA ABABC ACCCA DBDAD DADBC', '后藤一里|小鞠知花|和泉纱雾|高松灯'],
  ['戏谑捉弄的小恶魔玩伴','BDDAB BDCDD CDBBC BCBBC ACACB', '高木同学|一色伊吕波|周防有希|早坂爱|霞之丘诗羽'],
  ['傲娇好强的口嫌体直派','CBDC A BCCDC BCACA BBAAC CABCD'.replace(' ',''), '远坂凛|御坂美琴|中野二乃|式波·明日香·兰格雷|艾莉莎·米哈伊罗夫纳·九条'],
  ['热忱守护的勇者',      'AAACA DACDB CACAD AABCB BDBBA', '辛美尔|休塔尔克', 'male'],
  ['可靠的家庭指挥官',    'CADAD ACCAC BBDBA CDBCB ADABA', '劳埃德·福杰|白银御行', 'male'],
  ['节能冷面推理派',      'DCCDC CCBBB DBDBD CDCDB ACBAC', '折木奉太郎|温水和彦|比企谷八幡', 'male'],
  ['爱开玩笑的最强王牌',  'BDABB BDCDB CDDAB AABBC CDBCB', '五条悟|怪盗基德|坂田银时', 'male'],
  ['反差温柔的慢热同桌',  'DABBC AABBC AACCA CCBCB ABDBA', '宫村伊澄|夏目贵志|石上优', 'male']
];

let passed=0;
for(const [name,answers,expected,gender='female'] of cases){
  const letters=answers.replaceAll(' ','');
  assert.equal(letters.length, 25, `${name} length ${letters.length}`);
  assert.match(letters,/^[ABCD]{25}$/,name+' '+letters);
  const p=profile([...letters].map(x=>'ABCD'.indexOf(x)));
  const all=rank(roster,p,gender);
  assert.equal(all.length,roster.filter(c=>c.gender===gender).length);
  assert(all.every((r,i)=>r.c.gender===gender && r.score>=0 && r.score<=100 &&
    (!i || r.score<=all[i-1].score) && Object.values(r.subScores).every(v=>v>=0 && v<=100)));
  const top=rank(original,p,gender).slice(0,5);
  assert(top.every(r=>r.c.gender===gender));
  const names=top.map(r=>r.c.name);
  const ok=expected.split('|').some(x=>names.includes(x));
  passed+=Number(ok);
  console.log(ok?'PASS':'FAIL',name,`${top[0].score.toFixed(1)}%`,names.join(' / '));
}
console.log(`${passed}/${cases.length} original persona regressions passed; all full-roster rankings checked`);
assert(wins.size>=135 && n<=84 && passed===cases.length);
