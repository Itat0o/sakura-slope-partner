'use strict';
const $=q=>document.querySelector(q),main=$('main'),modal=$('dialog');
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const key='slope-moments-v2';
const goal=8;
let db={},roster=[],session,deck,idx=0,first=null,current,finished=false;
try{db=JSON.parse(localStorage.getItem(key))||{}}catch{}
db.records??=[];db.fav??=[];db.gender??='all';
if(db.draft){
 db.draft.ids=[...new Set(db.draft.ids)].filter(i=>Number.isInteger(i)&&cards[i]).slice(0,goal);
 if(!db.draft.ids.includes(db.draft.star))db.draft.star=null;
}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{}}
function show(html){modal.close();main.innerHTML=html;window.scrollTo(0,0)}
function pop(html){modal.innerHTML=html;modal.showModal();modal.scrollTop=0}
function img(c,lazy=false){
 return '<img alt="'+c.name+'" '+(lazy?'loading="lazy" ':'')+'src="'+c.image+'" data-id="'+c.id+'">';
}
function loadArt(el){
 const c=roster.find(c=>c.id===el.dataset.id),pic=portraits[c.id];
 if(!pic)return;
 const isFull=!!el.closest('.large,.portrait');
 const sources=[...new Set(isFull?[pic.small,pic.url]:[pic.small||pic.url])].filter(Boolean);
 const status=el.closest('.viewer')?.querySelector('.resolution');
 if(!navigator.onLine){if(status)status.textContent='离线 · 本地预览';return}
 let failed=false;
 const retry=el.closest('.viewer')?.querySelector('.retry');
 if(retry){retry.hidden=true;retry.onclick=()=>{if(status)status.textContent='正在重试…';loadArt(el)}}
 const done=()=>{
 if(status)status.textContent=(el.src===pic.url?'完整图片':failed?'预览':'原图加载中，预览')+' · '+el.naturalWidth+' × '+el.naturalHeight;
 };
 let last=0;
 sources.forEach((url,i)=>{
 const temp=new Image();
 temp.referrerPolicy='no-referrer';
 temp.onload=()=>{
 if(!el.isConnected||last>i+1||temp.naturalWidth<100)return;
 last=i+1;
 el.onload=done;
 el.src=url;
 el.dataset.loaded='yes';
 if(el.complete)done();if(el.closest('.original')){const frame=el.parentElement;frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;}
 };
 temp.onerror=()=>{if(status&&url===pic.url&&el.isConnected){failed=true;if(retry)retry.hidden=false;done()}};
 temp.src=url;
 });
}
document.addEventListener('load',e=>{
 const el=e.target;
 if(el.tagName!=='IMG'||!el.dataset.id||el.dataset.pending)return;
 el.dataset.pending='yes';loadArt(el)
},true);
function viewArt(id,plain=false,reveal=false){
 const c=roster.find(c=>c.id===id);
 pop(`<section class="viewer">
 <div class="row"><small class="rose">${reveal?'✿　与你邂逅的是':'樱花坡道　/　立绘'}</small><button aria-label="关闭" onclick="modal.close()">×</button></div>
 <div class="large" tabindex="0" title="点击切换原尺寸">${img(c)}</div>
 <div class="row tools"><small class="resolution" role="status">正在加载完整图片…</small><button hidden class="retry">重试</button><button onclick="scaleArt()" id="scale">原尺寸</button></div>
 <h3>${c.name}</h3><small>《${c.anime}》</small>
 ${reveal?'<button class="primary full" onclick="modal.close()">看看 TA 为什么心动</button>':`<div class="group"><button onclick="favorite('${id}',${plain})">${db.fav.includes(id)?'♥ 已收藏':'♡ 收藏'}</button><button class="primary" onclick="start('${id}')">指定邂逅</button></div>`}
 </section>`);
 $('.large').onclick=scaleArt;
 $('.large').onkeydown=e=>{if(e.key==='Enter')scaleArt()};
}
function scaleArt(){
 const frame=$('.large'),expanded=frame.classList.toggle('original');
 $('#scale').textContent=expanded?'适应窗口':'原尺寸';
 frame.scrollTop=0;frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;
}
function zoom(id,plain=false){viewArt(id,plain,false)}
function say(text){
 const target=roster.find(x=>x.id===session.mode);
 const gender=target?.gender||(session.mode==='pair'?'all':db.gender);
 return text.replaceAll('她',gender==='male'?'他':gender==='female'?'她':'TA');
}
function actionText(m){
 return say(m.body);
}

function home(){
 show(`<div class="panel hero"><section class="cover"><div class="kicker">SAKURA SLOPE</div><h1>樱花坡道的邂逅</h1>春天的第一封信，谁会写给你？</section>
 <section class="setup"><div class="kicker">✿　MEMORY ALBUM</div><h2>哪一刻，TA 会心动？</h2>
 <p>输入名字随机遇见一位角色，或选出 ${goal} 件你愿意做的小事，看看谁会为你心动。</p>
 <form id="nameMatch">
 <label for="nickname"><small>你的名字 · 也可以用昵称</small></label>
 <div class="name-entry"><input id="nickname" maxlength="12" enterkeyhint="go" placeholder="怎么称呼你？" required>
 <button class="primary" type="submit">随机匹配</button></div>
 </form>
 <small>想遇见谁？</small><div class="group">${['all','female','male'].map((g,i)=>`<button class="soft ${db.gender===g?'on':''}" onclick="db.gender='${g}';save();home()">${['不限','女生','男生'][i]}</button>`).join('')}</div>
 <button class="primary full" onclick="start()">${db.draft?.ids.length===goal?'查看邂逅结果':db.draft?'继续选择 · '+db.draft.ids.length+' / '+goal:'开始邂逅　→'}</button>
 <div class="group"><button onclick="catalog()">指定角色</button><button onclick="start('pair')">双人共鸣</button></div>
 </section></div><p class="muted">300 位角色　·　60 个心动瞬间　·　同人创作，仅供娱乐</p>`);
 const nickname=$('#nickname');
 nickname.value=db.nick||'';
 nickname.oninput=()=>{nickname.setCustomValidity('');db.nick=nickname.value;save()};
 $('#nameMatch').onsubmit=e=>{
  e.preventDefault();
  const nick=nickname.value.trim();
  if(!nick){nickname.setCustomValidity('请输入名字或昵称');nickname.reportValidity();return}
  db.nick=nick;
  randomMatch(nick,db.gender);
 };
}
function remember(record){
 db.records.unshift(record);
 db.records.length=Math.min(15,db.records.length);
 save();
}
function randomMatch(nick,gender,previous){
 const pool=roster.filter(c=>gender==='all'||c.gender===gender);
 const choices=pool.length>1?pool.filter(c=>c.id!==previous):pool;
 const c=choices[Math.floor(Math.random()*choices.length)];
 const record={mode:'random',nick,gender,choices:[c.id]};
 remember(record);
 randomResult(record);
}
function randomResult(record){
 const c=roster.find(c=>c.id===record.choices[0]);
 show(`<section class="panel narrow encounter">
 <div class="kicker">✿　随机邂逅</div>
 <div class="greeting"><bdi>${escapeText(record.nick)}</bdi>，你在樱花坡道遇见了</div>
 <h2>${c.name}</h2><small>《${c.anime}》</small>
 <button class="portrait" aria-label="查看完整立绘" onclick="zoom('${c.id}')">${img(c)}</button>
 <p class="serif">「${escapeText(c.quote)}」</p>
 <div class="group"><button class="soft" onclick="home()">回到坡道</button><button class="primary" id="redraw">再抽一次</button></div>
 <details><summary>和${c.name}相处的小事</summary>${c.loveStyle}</details>
 </section>`);
 $('#redraw').onclick=()=>randomMatch(record.nick,record.gender,c.id);
}
function start(mode='',fresh=false,previous=null){
 finished=false;
 first=previous;
 session=(!fresh&&!mode&&db.draft)||{ids:[],star:null,mode};
 session.no??=[];
 if(session.ids.length===goal)return finish();
 const preference=roster.find(c=>c.id===mode)?.gender||(mode==='pair'?'all':db.gender);
 const companions=roster.filter(c=>portraits[c.id]&&(preference==='all'||preference===c.gender));
 for(let i=companions.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[companions[i],companions[j]]=[companions[j],companions[i]]}
 deck=cards.map((m,i)=>({...m,illustration:companions[i%companions.length]}));
 for(let i=deck.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 idx=deck.findIndex(m=>!session.ids.includes(m.id));if(idx<0)idx=0;turn();
}
function turn(){
 if(!session.mode){db.draft=session;save()}
 const m=deck[idx],n=session.ids.length;
 show(`<section class="narrow"><div class="row"><button onclick="home()">‹ 返回</button><b>${session.mode==='pair'?first?'第二位 · ':'第一位 · ':session.mode?roster.find(c=>c.id===session.mode).name+' · ':''}心动碎片</b><span class="rose" aria-live="polite">♥ ${n} / ${goal}</span></div>
 <div class="steps" aria-hidden="true">${Array.from({length:goal},(_,i)=>'<i class="'+(i<n?'chosen':'')+'"></i>').join('')}</div>
 <small>再选 ${goal-n} 件${session.mode==='pair'&&!first?'，交给第二位':'，自动揭晓'}</small>
 <article class="panel scene" style="--h:${(m.group*31+325)%360}"><div class="illustration" aria-hidden="true">${img(m.illustration)}</div><div class="words"><div class="kicker">如果是你，你会这样做吗？</div>
 <h2>${say(m.title)}</h2><p class="serif">${actionText(m)}</p></div></article><p class="creditline">随机配图 · 左滑仅略过，点“不会这样做”降低相似行动的权重</p>
 <div class="group"><button onclick="move(-1)" class="soft">上一张</button><button onclick="decline()" class="soft">${session.no.includes(m.id)?"撤回略过":"不会这样做"}</button>
 <button class="primary" onclick="keep()">${session.ids.includes(m.id)?'撤回选择':'♡ 我会这样做'}</button></div>
 <div class="saved group">${session.ids.map(i=>`<span><button class="rose" onclick="mark(${i})">${session.star===i?'★':'☆'} ${say(cards[i].title)}</button><button aria-label="撤回选择" onclick="removeCard(${i})">×</button></span>`).join('')}</div>
 <small>${n?'点亮星号，标出最像你的行动':'左滑略过，右滑选择'}</small>
 <button onclick="start(session.mode,true,first)">重新选择</button></section>`);
 swipe($('.scene'),()=>move(1),()=>{if(!session.ids.includes(m.id))keep()});
}
function swipe(el,left,right){
 let x,y;
 el.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
 el.ontouchend=e=>{let t=e.changedTouches[0],d=t.clientX-x;if(Math.abs(d)>55&&Math.abs(d)>Math.abs(t.clientY-y))d<0?left():right()};
}
function decline(){
 const i=deck[idx].id;
 if(session.no.includes(i)){session.no=session.no.filter(x=>x!==i);turn();return}
 session.ids=session.ids.filter(x=>x!==i);if(session.star===i)session.star=null;
 session.no.push(i);move(1)
}
function move(d){idx=(idx+deck.length+d)%deck.length;turn()}
function mark(i){session.star=session.star===i?null:i;turn()}
function removeCard(i){session.ids=session.ids.filter(x=>x!==i);if(session.star===i)session.star=null;turn()}
function keep(){
 if(session.ids.length>=goal)return;
 const i=deck[idx].id;
 if(session.ids.includes(i))return removeCard(i);
 session.no=session.no.filter(x=>x!==i);
 session.ids.push(i);
 if(session.ids.length===goal)return finish();
 move(1)
}
function finish(){
 if(session.ids.length!==goal||finished)return;
 finished=true;
 if(session.mode==='pair'){
 if(!first){
  first=session;
  show(`<section class="panel narrow"><h2>轮到第二位了</h2><p>请把手机交给第二位。选满 ${goal} 件小事后，自动揭晓你们的共同选择。</p><button class="primary full" onclick="start('pair',true,first)">第二位开始</button></section>`);
  return;
 }
 const shared=first.ids.filter(i=>session.ids.includes(i));
 const common=[...new Set(first.ids.map(i=>cards[i].name))].filter(name=>session.ids.some(i=>cards[i].name===name));
 show(`<div class="panel narrow"><h2>双人共鸣</h2><p>共同选择了 ${shared.length} 幕</p>${shared.map(i=>'<h3>'+say(cards[i].title)+'</h3>'+say(cards[i].body)).join('')}<p>共同偏好 · ${common.join('、')||'各有各的心动'}</p>${[first,session].map((s,j)=>'<p>第 '+(j+1)+' 位 · '+s.ids.map(i=>say(cards[i].title)).join('、')+'</p>').join('')}<button onclick="home()">返回首页</button></div>`);return}
 let results=roster.filter(c=>session.mode?session.mode===c.id:db.gender==='all'||db.gender===c.gender).map(c=>evaluate(c,session)).sort((a,b)=>b.match-a.match||a.c.id.localeCompare(b.c.id));
 const record={...session,choices:results.slice(0,3).map(r=>r.c.id),nick:db.nick||''};
 if(!session.mode)delete db.draft;
 remember(record);report(record);viewArt(record.choices[0],false,true)
}
function report(record,k=0){
 if(record.mode==='random')return randomResult(record);
 current=record;
 const c=roster.find(c=>c.id===record.choices[k]),r=evaluate(c,record),m=r.best;
 const guide=Letter.guide(r);
 show(`<section class="narrow"><div class="panel">
 <div class="kicker">SAKURA　/　${record.mode?'指定邂逅':'平行世界'}</div>
 <button class="portrait" onclick="zoom('${c.id}')">${img(c)}</button>
 <h2>${c.name}</h2>《${c.anime}》<h3 class="rose">心动共鸣　${r.score}%</h3>
 <p>${c.archetype}</p><div class="left"><h3>哪些行动会打动 TA？</h3>
 ${reasons(r)}<b>你们的相处方式</b><p>${c.loveStyle}</p></div>
 <details open><summary>✉　拆开来信</summary><p>致${escapeText(record.nick||'你')}：</p>
 <p>你说你愿意${m.reason.replaceAll("她","我")}。读到这里，我把这一页折了个角。</p><p>${c.quote}</p><p>下次走过这条坡道，换我们一起把这一页写完吧。</p>—— ${c.name}</details>
 <details><summary>四季故事与相处指南</summary>${Letter.seasons(r).map(x=>'<h3>'+x.season+'</h3>'+x.text).join('')}<h3>相处小事</h3>${guide.dos.join('<br>')}</details>
 <div class="group">${record.choices.map((id,j)=>`<button class="soft ${j===k?'on':''}" onclick="report(current,${j})">${roster.find(c=>c.id===id).name}</button>`).join('')}</div>
 <p><select aria-label="海报尺寸"><option value="vertical">竖版</option><option value="wide">横版</option><option value="square">方形</option></select> <button class="soft" id="poster">保存纪念海报</button></p><small>海报使用本地图像，不含称呼</small>
 <button class="full primary" onclick="home()">回到坡道</button></div></section>`);
 $('#poster').onclick=async()=>{const a=document.createElement('a');a.download=c.name+'.png';a.href=await drawPoster(r,{persona:{title:m.name}},'',$('select').value);a.click()};
}
function journal(){
 show('<div class="panel narrow"><h2>邂逅足迹</h2><small>仅保留本机最近 15 次邂逅</small>'+db.records.map((r,i)=>{
 const c=roster.find(c=>c.id===r.choices[0]);
 const label=r.mode==='random'?'随机邂逅':cards[r.star??r.ids[0]].title.replaceAll('她',c.gender==='male'?'他':'她');
 return `<button class="record" onclick="report(db.records[${i}])">${img(c)}${c.name} · ${label}</button>`}).join('')+(db.records.length?'<button onclick="if(confirm(\'清空所有足迹？\')){db.records=[];save();journal()}">清空足迹</button>':'<p>还没有留下足迹</p>')+'<button onclick="home()">返回首页</button></div>')
}
function catalog(fav=false){
 show(`<h2>${fav?'精选立绘':'全角色图鉴'}</h2><div class="group"><button onclick="catalog(${!fav})">${fav?'角色资料':'浏览大图'}</button><button id="favorites">♡ 我的收藏</button></div>
 <input type="search" style="max-width:550px" placeholder="搜索角色、作品或萌点"><div class="grid"></div><button class="soft" id="more">加载更多</button>`);
 let limit=12,only=false;
 function filter(){
 const q=$('input').value.toLowerCase().trim();
 const list=roster.filter(c=>(!fav||only||portraits[c.id])&&(!only||db.fav.includes(c.id))&&[c.name,c.nameJp,c.anime,c.aliases,c.moePoints].join(' ').toLowerCase().includes(q));
 if(fav)list.sort((a,b)=>(galleryOrder.indexOf(a.id)+1||999)-(galleryOrder.indexOf(b.id)+1||999));
 $('.grid').innerHTML=list.slice(0,limit).map(c=>`<button aria-label="${c.name}" onclick="zoom('${c.id}',${fav})">${img(c,true)}${fav?'':c.name}</button>`).join('')||'暂无角色';
 $('#more').hidden=limit>=list.length;
 }
 $('input').oninput=()=>{limit=12;filter()};$('#more').onclick=()=>{limit+=12;filter()};$('#favorites').onclick=()=>{only=!only;$('#favorites').classList.toggle('on',only);filter()};filter()
}
function gallery(){catalog(true)}
function favorite(id,plain){db.fav=db.fav.includes(id)?db.fav.filter(x=>x!==id):[...db.fav,id];save();if($('.grid'))$('input').oninput();zoom(id,plain)}
async function init(){
 roster=window.localRoster||await (await fetch('data/characters.json')).json();
 home()
}
init().catch(()=>main.textContent='角色加载失败，请通过本地服务器打开，或使用单文件试玩版。');

