'use strict';
(() => {
  const $=s=>document.querySelector(s);
  const app=$('#app'), modal=$('#modal');
  const {questions,dimensions,labels,tags}=Quiz;
  const key='sakura.quiz.v2';
  const ROOT_URL='https://itat0o.github.io/sakura-slope-partner/';
  const prefKey='sakura.plus.3', journalKey='sakura.book.3';
  let soloDraft=null,duoDraft=null;
  let mode='solo',target='',peer=null,recordNow=null,choosing=false,shown=30,noticeTimer;
  let collection={history:[],awards:[],met:[]},posterShape='vertical',posterTheme='photo',showPosterName=false;
  const badges={first:['初次相逢','完成第一次测试'],letter:['纸短情长','拆开一封专属信笺'],duo:['心有灵犀','完成一次双人合拍'],star:['三颗心','在一次测试中点亮三道题'],wish:['一眼认定','完成指定角色测试'],morning:['花下偶遇','翻开今日签'],album:['花瓣收藏家','遇见五位不同的匹配角色'],poster:['定格春天','制作一张纪念海报']};
  function toast(msg){
    const el=$('#toast');
    (modal.open?modal:document.body).append(el);
    el.textContent=msg;el.classList.add('up');
    clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('up'),2600);
  }
  function releaseToast(){
    const el=$('#toast');
    if(el?.parentNode===modal)document.body.append(el);
  }
  modal.addEventListener('close',releaseToast);
  function readLocal(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
  function writeLocal(k,obj){try{localStorage.setItem(k,JSON.stringify(obj));}catch{storageOK=false}}
  function unlock(id){
    if(!collection.awards.includes(id)){collection.awards.push(id);writeLocal(journalKey,collection);toast('获得印章 · '+badges[id][0]);}
  }
  const savePair=()=>writeLocal(prefKey,{mode,target,peer});
  const valid=r=>r&&Array.isArray(r.a)&&r.a.length===25&&r.a.every(x=>[0,1,2,3].includes(x))&&Array.isArray(r.s)&&r.s.length<=3&&r.s.every(i=>Number.isInteger(i)&&i>=0&&i<25);
  const dayKey=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
  function today(){
    const pool=roster.filter(c=>gender==='all'||c.gender===gender);
    let n=dayKey();n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);
    return pool[((n^(n>>>16))>>>0)%pool.length];
  }
  const pack=r=>'S3'+r.a.join('')+'-'+r.s.map(i=>String.fromCharCode(65+i)).join('');
  function unpack(text){
    const match=/^S3([0-3]{25})-([A-Y]{0,3})$/.exec(text);
    if(!match || new Set(match[2]).size!==match[2].length)return null;
    return {a:[...match[1]].map(Number),s:[...match[2]].map(x=>x.charCodeAt(0)-65),n:'',g:'all',t:Date.now()};
  }
  function changeMode(next){
    if((mode==='duo')!==(next==='duo')){
      const current={answers,starred,step};
      if(mode==='duo')duoDraft=current;else soloDraft=current;
      const draft=next==='duo'?duoDraft:soloDraft;
      ({answers,starred,step}=draft||{answers:[],starred:[],step:0});
    }
    mode=next;savePair();save();
  }
  function acceptPair(invite,replace=false){
    const same=peer&&pack(peer)===pack(invite);
    const draft=mode==='duo'?{answers,starred}:duoDraft;
    if(!same&&!replace&&(peer||draft?.answers.length||draft?.starred.length)){
      popup('要换一份双人邀请吗？',`<p>加入新邀请会清除当前双人答卷和进度。单人进度与往期报告会保留。</p>
        <button class="primary wide" data-action="replace-pair" data-code="${pack(invite)}">加入新邀请</button>
        <button class="link" data-action="close">保留原进度</button>`);
      return;
    }
    changeMode('duo');
    if(!same){
      peer=invite;answers=[];step=0;starred=[];save();savePair();
    }
    home();
  }
  function receiveHash(){
    if(!roster.length||!location.hash.startsWith('#pair='))return;
    const invite=unpack(location.hash.slice(6));
    try{history.replaceState(null,'',location.pathname+location.search)}catch{}
    if(invite)acceptPair(invite);
    else toast('邀请码不完整，请对方重新发送');
  }
  function initPlus(){
    const b=readLocal(journalKey),p=readLocal(prefKey);
    if(b&&Array.isArray(b.history)&&Array.isArray(b.awards)&&Array.isArray(b.met)){
      collection={history:b.history.filter(r=>valid(r)&&(!r.other||valid(r.other))&&['all','female','male'].includes(r.g)&&typeof r.n==='string').slice(0,15),awards:b.awards.filter(a=>Object.hasOwn(badges,a)),met:b.met.slice(0,500)};
    }
    if(p&&['solo','target','duo'].includes(p.mode)){
      mode=p.mode;target=roster.find(c=>c.id===p.target)?.id||'';peer=valid(p.peer)?p.peer:null;
    }
    soloDraft={answers,starred,step};
    const stored=readLocal('sakura.duo.progress');
    if(stored&&Array.isArray(stored.answers)&&stored.answers.length<25&&stored.answers.every(i=>[0,1,2,3].includes(i))&&Number.isInteger(stored.step)&&stored.step>=0&&stored.step<=stored.answers.length&&Array.isArray(stored.starred)){
      duoDraft={answers:stored.answers,step:stored.step,starred:stored.starred.filter(i=>Number.isInteger(i)&&i>=0&&i<25).slice(0,3)};
    }
    if(mode==='duo')({answers,starred,step}=duoDraft||{answers:[],starred:[],step:0});
  }
  function remember(r){
    collection.history.unshift(r);collection.history.length=Math.min(15,collection.history.length);
    if(!r.other){
      const c=r.id||Matcher.rank(roster,Matcher.profile(r.a,r.s),r.g)[0].c.id;
      if(!collection.met.includes(c))collection.met.push(c);
      unlock('first');if(r.id)unlock('wish');if(r.s.length===3)unlock('star');
      if(collection.met.length>=5)unlock('album');
    }
    writeLocal(journalKey,collection);
  }
  function showRecord(r){
    recordNow=r;
    if(r.other){duoReport(r);return}
    ideal=Matcher.profile(r.a,r.s);
    const ranking=Matcher.rank(roster,ideal,r.g);
    const selected=roster.find(c=>c.id===r.id);
    results=ranking.slice(0,6);
    if(selected)results=[Matcher.compare(ideal,selected),...ranking.filter(x=>x.c!==selected).slice(0,5)];
    letterOpen=false;report(0);
  }
  function openPicker(){
    choosing=true;filter='all';shown=30;search='';scroll=0;codex();
  }
  async function copyText(text,b){
    try{await navigator.clipboard.writeText(text);const t=b.textContent;b.textContent='已复制';setTimeout(()=>{if(b.isConnected)b.textContent=t},1800)}
    catch{
      popup('长按复制',`<textarea id="manual" readonly rows="5">${esc(text)}</textarea>`);
      $('#manual').focus();$('#manual').select();
    }
  }
  function switcher(labels,active,action){
    return Object.entries(labels).map(([k,v])=>`<button data-action="${action}" data-value="${k}" aria-pressed="${k===active}">${v}</button>`).join('');
  }

  const notes=['初次见面，跟着第一感觉选就好。','一起过日子的细节，也很让人在意呢。','偶尔也让别人照顾你一下吧。','说到心动，会想起哪个瞬间呢？','最后五题了，一起去看看故事的结局吧。'];
  let roster=[], gender='female', nickname='', answers=[], starred=[], step=0, timer, ideal, results, current, letterOpen=false;
  let filter='all', search='', scroll=0, view=0, detailView=0, storageOK=true, starNotice='';

  const esc=s=>String(s||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  for(let i=0;i<18;i++){
    const petal=document.createElement('i');
    petal.style.cssText=`left:${Math.random()*100}%;animation-delay:-${Math.random()*22}s;animation-duration:${13+Math.random()*10}s;width:${7+Math.random()*9}px`;
    $('#petals').append(petal);
  }

  async function json(path){
    const response=await fetch(path);
    if(!response.ok) throw Error(response.status);
    return response.json();
  }
  async function load(){
    try {
      roster=window.SAKURA_DATA || await json('data/characters.json?v=301');
      if(!Array.isArray(roster)||!roster.length) throw Error();
      document.querySelectorAll('.book').forEach(b=>b.disabled=false);
      $('#bookLabel').textContent='角色图鉴';
      initPlus();
      home();
      receiveHash();
    } catch {
      app.innerHTML='<p class="center">角色手册加载失败。<button data-action="retry">点击重试</button></p>';
    }
  }

  function restore(){
    try{
      const s=JSON.parse(localStorage.getItem(key));
      if(s){
        if(['male','female','all'].includes(s.gender)) gender=s.gender;
        if(typeof s.nickname==='string') nickname=s.nickname.slice(0,12);
        if(Array.isArray(s.starred)) starred=s.starred.filter(x=>Number.isInteger(x)&&x>=0&&x<25).slice(0,3);
        if(Array.isArray(s.answers) && s.answers.length<25 && s.answers.every(a=>[0,1,2,3].includes(a))
          && Number.isInteger(s.step) && s.step>=0 && s.step<=s.answers.length){
          answers=s.answers; step=s.step;
        }
      }
    }catch { storageOK=false; }
  }
  function save(){
    if(mode==='duo'){
      duoDraft={answers,starred,step};
      writeLocal('sakura.duo.progress',duoDraft);return;
    }
    soloDraft={answers,starred,step};
    try { localStorage.setItem(key,JSON.stringify({gender,nickname,answers,starred,step})); }
    catch { storageOK=false; }
  }
  function display(html){
    view++;
    clearTimeout(timer);
    app.innerHTML=html;
    app.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function home(){
    if(!roster.length) return;
    if(modal.open)modal.close();
    display($('#landing').innerHTML);
    $('input[value="'+gender+'"]').checked=true;
    const nickEl=$('#nickInput');
    if(nickEl){
      nickEl.value=nickname;
      nickEl.oninput=()=>{nickname=nickEl.value.slice(0,12);save();};
    }
    const total=roster.length,works=workCount();
    $('#total').textContent=`${total} 位角色 · ${works} 部作品`;
    $('#modes').innerHTML=switcher({solo:'缘分匹配',target:'指定角色',duo:'双人合拍'},mode,'mode');
    $('#intro').textContent=mode==='duo'?'各答 25 题，看看你们有多合拍。':mode==='target'?'选一位角色，看看你们有多合拍。':`25 道题 · ${total} 位角色 · 一封专属情书`;
    const c=roster.find(c=>c.id===target);
    $('fieldset').hidden=mode!=='solo';
    $('.nick-box').hidden=mode==='duo';
    if(mode==='target')$('#other').innerHTML=`<button class="pick-target" data-action="pick">${c?portrait(c):'<img src="assets/sakura.svg" alt="">'}<span><b>${c?c.name:'从图鉴里选一个人'}</b><small>${c?esc(c.anime):'可按作品、名字或萌点搜索'}</small></span><strong>${c?'更换':'选择'}</strong></button>`;
    if(mode==='duo')$('#other').innerHTML=`<div class="duo-note"><b>${peer?'已收到第一份答卷':'两个人，各自作答'}</b><p>${peer?'现在请第二位独立答题。完成后会显示你们的偏好对照和相处建议。':'先由你答题，再把手机交给朋友。也可以发送专属链接，邀请对方在另一台设备上作答。'}</p>${peer?'<button class="link" data-action="handoff">查看邀请方式</button>':'<button class="link" data-action="join">我有邀请码</button>'}</div>`;
    const start=$('[data-action=start]');
    start.textContent=mode==='target'&&!c?'挑选角色':answers.length?'继续第 '+(step+1)+' 题':mode==='duo'?(peer?'第二位开始答题':'第一位开始答题'):mode==='target'?'测试我和 TA 的契合度':'开始邂逅';
    $('#resume').innerHTML=answers.length?'<button class="link" data-action="reset">清空进度，重新开始</button>':'';
    showDaily();
  }
  function showDaily(){
    const c=today(),d=new Date();
    $('#daily').innerHTML=`<button data-action="daily" class="day-card">
      <span class="day-date"><b>${String(d.getDate()).padStart(2,'0')}</b>${d.getMonth()+1} 月</span>
      <span class="day-text"><b>今日邂逅</b><span>${esc(c.quote)}</span></span>
      ${portrait(c)}<span class="seal">拆签</span></button>`;
  }
  function startTest(){
    if(mode==='target'&&!target){openPicker();return}
    savePair();save();quiz();
  }
  function reset(){
    answers=[]; starred=[]; step=0; starNotice='';
    startTest();
  }
  function handoff(){
    if(!peer)return home();
    display(`<section class="paper quiz panel center">
      <img class="bloom" src="assets/sakura.svg" alt="">
      <h1>等另一朵花开</h1><p>第一份答卷已写好。把手机交给第二位，或让对方在自己的设备上打开邀请链接。</p>
      <button class="primary" data-action="start">在这台设备上继续</button>
      <div class="invite"><h3>邀请另一台设备</h3>
      <p>邀请中包含可还原的答案和重点题，不含昵称。只发给信任的人。结果会显示在完成第二份答卷的设备上。</p>
      <button class="btn-soft" data-action="invite">复制邀请链接</button>
      <button class="btn-soft" data-action="code">复制邀请码</button>
      </div><button class="link" data-action="forget">${answers.length?'移除第一份答卷及第二位进度':'移除第一份答卷'}</button></section>`);
  }

  function renderStarBtn(){
    const isStar=starred.includes(step);
    return `<button class="star-btn ${isStar?'active':''}" data-action="star" aria-pressed="${isStar}">
      ${isStar?'♥ 核心在意题 · 权重×2.2':`♡ 标记为关键题 (${starred.length}/3)`}
    </button>`;
  }
  function quiz(){
    const q=questions[step], chapter=Math.floor(step/5);
    display(`<section class="quiz panel">
      <div class="row"><b class="pill">${mode==='duo'?(peer?'第二位':'第一位')+' · ':''}${q.chapter}</b><strong>${String(step+1).padStart(2,'0')} / 25</strong></div>
      <div class="progress"><i style="width:${step*4}%"></i></div>
      <div class="quiz-tools">${renderStarBtn()}<span class="star-hint" id="starHint">${esc(starNotice)||'最看重的情境可点亮加权'}</span></div>
      <div class="companion"><img src="assets/katou-megumi-hero.jpg" alt="加藤惠"><span>${notes[chapter]}</span></div>
      <h2>${q.title}</h2>
      ${q.options.map((o,i)=>`<button class="option ${answers[step]===i?'picked':''}" data-action="answer" data-i="${i}"><b>${o.key}</b>${o.text}</button>`).join('')}
      <div class="row"><button class="link" data-action="back">← 返回${step?'上一题':'首页'}</button>
      <small>${storageOK?'进度自动保存在本机':'本次进度仅在页面内保留'}</small></div>
    </section>`);
    starNotice='';
    const bar=$('.progress i');
    requestAnimationFrame(()=>requestAnimationFrame(()=>bar.style.width=(step+1)*4+'%'));
  }
  function toggleStar(){
    const idx=starred.indexOf(step);
    if(idx>=0){
      starred.splice(idx,1);
      starNotice='已取消本题加权';
    } else if(starred.length>=3){
      starNotice='最多标记 3 道核心关键题哦';
    } else {
      starred.push(step);
      starNotice='这道题的权重为 2.2 倍';
    }
    save();
    const wrap=$('.quiz-tools');
    if(wrap) wrap.innerHTML=`${renderStarBtn()}<span class="star-hint" id="starHint">${esc(starNotice)}</span>`;
    starNotice='';
  }
  function answer(button,i){
    if(!$('.quiz') || $('.quiz').inert) return;
    $('.quiz').inert=true;
    $('.picked')?.classList.remove('picked');
    button.classList.add('picked');
    answers[step++]=i;
    if(step===questions.length){
      const record={a:answers.slice(),s:starred.slice(),g:mode==='target'?roster.find(c=>c.id===target).gender:gender,n:mode==='duo'?'':nickname,t:Date.now(),id:mode==='target'?target:''};
      answers=[];step=0;starred=[];save();
      if(mode==='duo'&&!peer){
        peer=record;savePair();handoff();return;
      }
      if(mode==='duo'){
        record.other=peer;peer=null;savePair();unlock('duo');
      }
      remember(record);
      showRecord(record);
      return;
    }
    save();
    timer=setTimeout(quiz,190);
  }
  const pills=items=>items.map(x=>`<span class="pill">${x}</span>`).join('');
  const portrait=c=>`<img class="portrait" src="${c.image}" alt="${c.name}" loading="lazy">`;
  const percent=r=>r.score.toFixed(1)+'%';
  function identity(c){
    return `<div class="identity"><div>${portrait(c)}${c.heroImage?'<button class="link" data-action="art">查看樱花插画</button>':''}</div>
      <div><div class="accent">${c.archetype}</div><h1>${c.name}</h1><div>${c.nameJp!==c.name?c.nameJp||'':''}</div>
      <p>《${c.anime}》</p>${pills([c.cv&&'CV '+c.cv,c.birthday&&'生日 '+c.birthday,c.height&&'身高 '+c.height].filter(Boolean))}</div></div>`;
  }
  function bio(c){
    return `<h3>原著角色档案</h3><p>${esc(c.summary.replace(`${c.name}是《${c.anime}》中的角色。`,''))}</p>
      ${Object.entries({portrait:c.portraitUrl,cast:c.castUrl,...c.sourceUrls}).filter(([k,u])=>['bangumi','moegirl','cast','portrait'].includes(k)&&/^https:\/\//.test(u)).map(([k,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${({bangumi:'Bangumi',moegirl:'萌娘百科',cast:'配音资料',portrait:'画像来源'})[k]}</a>`).join('')}`;
  }
  function radar(c){
    const point=(i,v)=>{
      const angle=i*Math.PI/3;
      return [180+Math.sin(angle)*v,138-Math.cos(angle)*v];
    };
    const poly=(values,cls='')=>`<polygon class="${cls}" points="${values.map((v,i)=>point(i,v*10).join(',')).join(' ')}"/>`;
    return `<svg class="radar" viewBox="0 0 360 276" role="img" aria-label="理想画像与角色设定六维对照">
      ${[2,4,6,8,10].map(v=>poly(Array(6).fill(v))).join('')}
      ${Matcher.axes.map((name,i)=>{
        const [x,y]=point(i,100),[tx,ty]=point(i,i%3?143:123);
        return `<path d="M180 138 L${x} ${y}"/><text x="${tx}" y="${ty+5}">${name}</text>`;
      }).join('')}
      ${poly(Matcher.radar(ideal.U),'rose')}${poly(Matcher.radar(c.dims),'gold')}</svg>
      <div class="legend">● 你的理想伴侣画像　<span>● 角色原著设定画像</span></div>`;
  }
  const preferences={
    gap_charm:'平日与私下的反差',slice_of_life:'琐碎日常里的陪伴',protective:'关键时刻有人站在你身前',
    devoted:'被坚定地选择',passionate:'为热爱全力以赴的劲头',battle_partner:'遇到难题时并肩行动',
    heavy_fate:'跨越时间的牵挂',creative_partner:'把两个人的点子变成作品',intellectual:'有条理地拆解难题',
    mysterious:'一点点揭开秘密的过程',playful:'玩笑里的亲密感',leader:'有人主动带头拿主意',
    quiet_support:'不声张的体贴',introvert:'安静独处的空间',gentle_healer:'低落时被温柔接住',
    genki_sunshine:'能带动气氛的明快个性',tsundere:'嘴硬却藏不住的关心',slow_burn:'慢慢熟悉彼此的节奏',
    homemaker:'一起照料生活的踏实感',straightforward:'把心意说清楚的勇气',independent:'彼此保留选择的自由',
    cool_beauty:'克制冷静的气质',deadpan_tease:'一本正经的幽默',shy:'欲言又止的心动',
    adventurous:'一起探索未知的冲动',low_drama:'平稳少波折的关系'
  };
  function explain(r){
    const used=new Set();
    const items=[];
    for(const starIdx of (ideal.starred||[])){
      const pick=ideal.picks[starIdx];
      const t=pick.preferTags.find(tag=>r.matched.includes(tag))||pick.preferTags[0];
      used.add(starIdx);
      items.push({index:starIdx, t, isStar:true});
    }
    for(const t of new Set([...r.matched,...ideal.strongest])){
      if(items.length>=3) break;
      const candidates=ideal.picks.map((o,i)=>o.preferTags.includes(t)?i:-1).filter(i=>i>=0);
      const index=candidates.find(i=>!used.has(i));
      if(index!==undefined){
        used.add(index);
        items.push({index, t, isStar:false});
      }
    }
    return items.slice(0,3).map(({index,t,isStar})=>{
      const shared=r.matched.includes(t);
      const related=Object.keys(ideal.picks[index].dimWeights)
        .sort((a,b)=>Math.abs(ideal.U[a]-r.c.dims[a])-Math.abs(ideal.U[b]-r.c.dims[b]))[0];
      const name=labels[dimensions.indexOf(related)];
      const line=shared
        ? `你看重${preferences[t]}，这与${r.c.name}的「${tags[t]}」特质相呼应。`
        : `你看重${preferences[t]}。对照本题关联的「${name}」维度，你的理想值是 ${ideal.U[related].toFixed(1)}，TA 的设定值是 ${r.c.dims[related]}。`;
      return `<li><b>第 ${index+1} 题 · ${tags[t]}${isStar?' <span class="pill gold-pill">♥ 核心关键题</span>':''}</b><p>${ideal.picks[index].text}</p>${line}</li>`;
    }).join('');
  }
  function renderPersonaCard(r){
    const p=ideal.persona, sub=r.subScores;
    return `<section class="persona-card">
      <div class="persona-head">
        <div class="persona-title">你的恋爱人格 · ${p.title}</div>
        <span class="pill gold-pill">${p.badge}</span>
      </div>
      <p class="persona-desc">${p.desc}</p>
      <div class="subscores">
        <div class="sub-bar"><span>同频共鸣</span><strong>${sub.harmony}%</strong><div><i style="width:${sub.harmony}%"></i></div></div>
        <div class="sub-bar"><span>心动火花</span><strong>${sub.chemistry}%</strong><div><i style="width:${sub.chemistry}%"></i></div></div>
        <div class="sub-bar"><span>萌点契合</span><strong>${sub.affinity}%</strong><div><i style="width:${sub.affinity}%"></i></div></div>
      </div>
    </section>`;
  }
  function renderLetterBox(r){
    const c=r.c;
    const nick=(recordNow?.n??nickname).trim();
    if(!letterOpen){
      return `<section class="letter-wrap" id="letterSection">
        <button class="envelope" data-action="open-letter" aria-expanded="false">
          <div class="wax-seal">❀</div>
          <div class="eyebrow">PERSONAL LOVE LETTER</div>
          <h3>来自 ${c.name} 的专属情书</h3>
          <p>致 ${esc(nick||'你')} · 轻触拆信</p>
        </button>
      </section>`;
    }
    const letter=Letter.compose(r, ideal, nick);
    return `<section class="letter-wrap" id="letterSection">
      <div class="letter-paper">
        <div class="letter-top">
          <div class="letter-salute">${esc(letter.salutation)}</div>
          <span class="pill gold-pill">${letter.styleName.split(' · ')[0]}</span>
        </div>
        <div class="letter-body">
          ${letter.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}
        </div>
        ${letter.ps?`<div class="letter-ps">${esc(letter.ps)}</div>`:''}
        <div class="letter-sign">
          <b>—— ${esc(letter.signOff)}</b>
          <small>${esc(letter.stamp)} · 原创同人信笺</small>
        </div>
        <div class="letter-actions">
          <div>
            <button class="btn-soft" data-action="copy-letter">复制信笺全文</button>
            <button class="btn-soft" data-action="edit-nick">修改称呼</button>
          </div>
          <button class="link" data-action="fold-letter">收起信封 ↑</button>
        </div>
      </div>
    </section>`;
  }
  function renderSeasonsAndGuide(r){
    const sList=Letter.seasons(r, ideal);
    const g=Letter.guide(r);
    return `
      <h3>与 ${r.c.name} 的四季恋爱剧本</h3>
      <div class="seasons-grid">
        ${sList.map(s=>`<div class="season-card"><h4>${s.season}</h4><p>${s.text}</p></div>`).join('')}
      </div>
      <h3>相处小贴士</h3>
      <div class="guide-grid">
        <div class="guide-box">
          <h4>✓ 让 TA 心动的相处加分项</h4>
          <ul>${g.dos.map(x=>`<li>${x}</li>`).join('')}</ul>
        </div>
        <div class="guide-box dont">
          <h4>✕ 需要留意的相处边界</h4>
          <ul>${g.donts.map(x=>`<li>${x}</li>`).join('')}</ul>
        </div>
      </div>`;
  }
  function scales(p,other){
    const a=Matcher.style(p),b=other?Matcher.style(other):null;
    return a.map((v,i)=>`<div class="scale">
      <b>${v.label}</b>
      <div class="scale-line"><i style="left:${v.value}%"></i>${b?`<i class="their" style="left:${b[i].value}%"></i>`:''}</div>
      <div class="row"><small>${v.low}</small><small>${v.high}</small></div>
      ${b?'':`<p>${v.text}</p>`}</div>`).join('');
  }
  function duoReport(r){
    const a=Matcher.profile(r.other.a,r.other.s),b=Matcher.profile(r.a,r.s);
    const pair=Matcher.duo(a,b);
    display(`<article class="panel report duo-report"><div class="eyebrow">SAKURA SLOPE</div>
      <h1>两个人的相处手册</h1>
      <div class="duo-score"><b>${pair.score}%</b><span>偏好相似度</span></div>
      <p class="center">${pair.sameCount===25?'25 道题，你们的选择完全一致。':pair.sameCount?`25 题里，有 ${pair.sameCount} 题你们选得一样。`:'每道题的选择都不同，来看看彼此的相处偏好吧。'}</p>
      <h2>会心一笑的瞬间</h2>${pair.common.map(x=>`<p>${esc(x)}</p>`).join('')}
      <h2>相处节奏</h2><div class="row two-keys"><strong>● 第一位</strong><strong>◆ 第二位</strong></div>${scales(a,b)}
      <h2>下次见面，试试这样做</h2>${pair.tips.map(x=>`<p>${esc(x)}</p>`).join('')}
      <small>六项偏好的接近程度占 60%，相同答案占 40%。分数仅供聊天参考。</small>
      <div class="share-row"><button class="btn-soft" data-action="copy-duo">复制合拍结果</button><button class="btn-soft" data-action="home">回到首页</button></div>
      </article>`);
  }
  function alternatives(r){
    const picks=Matcher.rank(roster,ideal,recordNow.g).filter(x=>x.c.id!==r.c.id);
    const ids=new Set();
    const tabs=[['综合契合','rawScore','十维偏好与标签综合'],['一眼心动','chemistry','更看重表达和心动节奏'],['长久陪伴','harmony','更看重日常与陪伴']];
    return tabs.map(([label,k,desc])=>{
      const score=x=>k==='rawScore'?x.rawScore:x.subScores[k];
      const pick=picks.filter(x=>!ids.has(x.c.id)).sort((a,b)=>score(b)-score(a)||b.rawScore-a.rawScore)[0];
      if(!pick)return '';
      ids.add(pick.c.id);
      return `<button data-action="compare" data-i="${roster.indexOf(pick.c)}"><strong>${label}</strong>${portrait(pick.c)}<b>${pick.c.name}</b><small>${desc}</small></button>`;
    }).join('');
  }
  function report(i){
    current=i;
    const r=results[i],c=r.c;
    const alt=recordNow.id===c.id?'本命契合报告':'灵魂契合报告';
    const diff=dimensions.slice().sort((a,b)=>Math.abs(ideal.U[b]-c.dims[b])-Math.abs(ideal.U[a]-c.dims[a]))[0];
    const close=dimensions.slice().sort((a,b)=>Math.abs(ideal.U[a]-c.dims[a])-Math.abs(ideal.U[b]-c.dims[b]))[0];
    const contrast={warmth:'遇到挫折时，先给个拥抱还是一起想办法？',energy:'周末你想去人群中走走，还是安静休息？',directness:'喜欢的时候，你会主动说出来吗？',dominance:'两个人都没主意时，谁来定约会地点？',intellect:'意见不同时，先聊感受还是先理清事实？',domestic:'一起下厨和出门探店，你更期待哪种？',playfulness:'什么时候你希望对方收起玩笑，认真听你说？',devotion:'各自忙碌时，什么样的联系会让你安心？',mystery:'惊喜和提前商量，你更喜欢哪种？',passion:'为了各自的爱好，你们想留出多少时间？'};
    const shade=ideal.U[diff]>c.dims[diff]?'你的期待稍高':'角色的这一面更鲜明';
    const tagsHit=[...new Set([...r.points,...r.matched.map(t=>tags[t])])];
    display(`<article class="report panel">
      <div class="row report-head"><b>${alt}</b><strong>${percent(r)}</strong></div>
      ${identity(c)}
      <blockquote>“${esc(c.quote)}”<small>原创角色独白</small></blockquote>
      <div class="recap"><b>你们在「${labels[dimensions.indexOf(close)]}」上最接近</b>
      <p>${esc(c.loveStyle)}</p></div>
      ${renderLetterBox(r)}
      <div class="share-row"><button class="primary" data-action="poster">制作纪念海报</button><button class="btn-soft" data-action="share">分享结果</button></div>
      ${renderPersonaCard(r)}
      <h2>哪些选择让你们靠近？</h2>
      ${pills(tagsHit.slice(0,7))||'<p>这次主要是相处节奏上的相似。</p>'}
      <ul class="clues">${explain(r)}</ul>
      <div class="conversation"><strong>可以聊聊「${labels[dimensions.indexOf(diff)]}」</strong><p>${shade}。${contrast[diff]}</p></div>
      <details><summary>六项相处偏好与雷达图</summary>${scales(ideal)}${radar(c)}</details>
      <details><summary>和 ${c.name} 的四季故事</summary>${renderSeasonsAndGuide(r)}</details>
      <details><summary>角色档案与资料来源</summary>${pills(c.moePoints)}${bio(c)}<p class="fine">情书与四季故事根据角色印象创作，仅供娱乐。</p></details>
      <h2>换个角度看缘分</h2>
      <div class="alt-grid">${alternatives(r)}</div>
      <details><summary>查看其他高契合角色</summary><div class="runners">
      ${results.map((other,j)=>j===i?'':`<button data-action="report" data-i="${j}">${portrait(other.c)}
        <b>${percent(other)}</b>${other.c.name}<small>《${other.c.anime}》</small></button>`).join('')}</div></details>
      <div class="share-row"><button class="link" data-action="copy-result">复制分享文案</button><button class="link" data-action="home">回到首页</button></div>
      </article>`);
  }
  function shareMessage(){
    const r=results[current];
    return `我在樱花坡道遇见了《${r.c.anime}》的${r.c.name}，契合度 ${percent(r)}。我的恋爱人格是「${ideal.persona.title}」。你会遇见谁？`;
  }
  function journal(){
    const items=collection.history.map((r,i)=>{
      let title='';
      if(r.other){
        const score=Matcher.duo(Matcher.profile(r.other.a,r.other.s),Matcher.profile(r.a,r.s)).score;
        title=`双人合拍 · ${score}%`;
      }else{
        const p=Matcher.profile(r.a,r.s);
        const c=roster.find(x=>x.id===r.id);
        const result=c?Matcher.compare(p,c):Matcher.rank(roster,p,r.g)[0];
        title=`${c?'本命 · ':''}${result.c.name}　${percent(result)}`;
      }
      return `<button class="entry" data-action="replay" data-i="${i}"><b>${esc(title)}</b><small>${new Date(r.t).toLocaleDateString('zh-CN')}</small></button>`;
    }).join('');
    popup('我的足迹',`<p class="fine">${storageOK?'最近 15 次答卷和印章只保存在当前浏览器，可随时清除。':'当前浏览器禁止存储，离开后足迹会消失。'}</p>
      <h3>樱花印章　${collection.awards.length} / ${Object.keys(badges).length}</h3>
      <div class="awards">${Object.entries(badges).map(([id,[name,hint]])=>{
        const got=collection.awards.includes(id);
        return `<div class="${got?'earned':''}"><img src="assets/sakura.svg" alt=""><b>${got?name:'未点亮'}</b><small>${hint}</small></div>`;
      }).join('')}</div>
      <h3>往期报告</h3>${items||'<p>完成第一次测试后，报告会收在这里。</p>'}
      <button class="link" data-action="clear">清除本机足迹与进度</button>`);
  }

  function refreshLetterSection(){
    const el=$('#letterSection');
    if(el && results && results[current]){
      el.outerHTML=renderLetterBox(results[current]);
      const next=$('#letterSection');
      if(next?.getBoundingClientRect?.().top<0)next.scrollIntoView({block:'start'});
    }
  }
  function popup(title,html,back=false){
    releaseToast();
    detailView++;
    modal.innerHTML=`<div class="row sticky"><h2>${esc(title)}</h2><button class="link" data-action="${back?'list':'close'}">${back?'← 返回图鉴':'关闭 ×'}</button></div>${html}`;
    if(!modal.open) modal.showModal();
    modal.scrollTop=0;
  }
  const normalized=s=>s.normalize('NFKC').toLowerCase();
  const workCount=()=>new Set(roster.map(c=>normalized(c.anime))).size;
  function grid(){
    const query=normalized(search.trim());
    const found=roster.filter(c=>(filter==='all'||filter===c.gender)&&
      normalized([c.name,c.nameJp,c.nameCnBgm,c.anime,c.subjectName,...(c.aliases||[]),...c.moePoints,...c.canonTags.map(t=>tags[t])].join(' ')).includes(query));
    $('#count').textContent=found.length+' 位';
    $('#grid').innerHTML=found.slice(0,shown).map(c=>`<button data-action="${choosing?'target':'profile'}" data-i="${roster.indexOf(c)}">${portrait(c)}${c.name}<small>${c.anime}</small></button>`).join('')||'<p>没有找到角色，试试作品名或萌点。</p>';
    $('#more').hidden=found.length<=shown;
  }
  function codex(){
    popup(choosing?'选择你的本命角色':roster.length+' 位角色',`<input type="search" placeholder="搜索角色、作品或萌点" aria-label="搜索角色、作品或萌点">
      <div class="filters">${['all','female','male'].map((g,i)=>`<button data-action="filter" data-g="${g}" aria-pressed="${g===filter}">${['全部','女生','男生'][i]}</button>`).join('')}<small id="count"></small></div>
      <div id="grid"></div><button class="btn-soft wide" id="more" data-action="more">查看更多</button>`);
    const input=$('input[type=search]');
    input.value=search;
    input.oninput=()=>{search=input.value;shown=30;grid();};
    grid();
    modal.scrollTop=scroll;
  }
  function profile(i){
    const c=roster[i];
    const back=modal.open&&!!$('#grid');
    popup('角色档案',`${identity(c)}${pills(c.moePoints)}${bio(c)}
      <button class="primary wide" data-action="target" data-i="${i}">指定 ${c.name} 做测试</button>
      <h3>十维设定</h3>${dimensions.map((d,j)=>`<div class="meter">${labels[j]}<div><i style="width:${10*c.dims[d]}%"></i></div>${c.dims[d]}</div>`).join('')}`,back);
  }
  function daily(){
    const c=today();unlock('morning');
    popup('今日邂逅',`<div class="daily-card">${identity(c)}
      <blockquote>“${esc(c.quote)}”<small>今日签 · 原创独白</small></blockquote>
      <p>${esc(c.loveStyle)}</p>
      <button class="primary wide" data-action="target" data-i="${roster.indexOf(c)}">测试我和 TA 的契合度</button></div>`);
  }
  async function poster(){
    popup('制作纪念海报',`<div class="tabs">${switcher({photo:'契合签文',letter:'情书摘录'},posterTheme,'theme')}</div>
      <div class="tabs">${switcher({vertical:'竖版',square:'方形',wide:'横版'},posterShape,'shape')}</div>
      ${recordNow.n.trim()?`<label class="poster-name"><input type="checkbox" id="showPosterName" ${showPosterName?'checked':''}>在海报上显示称呼「${esc(recordNow.n.trim())}」</label>`:''}
      <div id="draw" class="center"><p>正在绘制…</p></div>`);
    const ticket=detailView;
    try{
      const r=results[current],url=await drawPoster(r,ideal,showPosterName?recordNow.n:'',posterShape,posterTheme,ROOT_URL);
      if(!modal.open||ticket!==detailView) return;
      unlock('poster');
      $('#draw').innerHTML=`<img class="poster ${posterShape}" src="${url}" alt="${esc(r.c.name)}纪念海报">
      <a download="樱花坡道-${esc(r.c.name)}.png" href="${url}">下载海报</a> <small>手机也可长按图片保存</small>`;
    }catch{if(modal.open&&ticket===detailView)$('#draw').innerHTML='<p>图片暂时无法加载。</p><button class="btn-soft" data-action="poster">重新绘制</button>';}
  }

  function editNickModal(){
    popup('定制专属情书称呼',`
      <div class="nick-box">
        <label class="nick-label" for="modalNickInput">希望 ${esc(results[current].c.name)} 在信里怎么称呼你？</label>
        <input id="modalNickInput" class="nick-input" type="text" maxlength="12" value="${esc(recordNow.n)}" placeholder="例如：阿昊 / 旅人">
      </div>
      <div style="margin-top:14px"><button class="primary" data-action="save-nick">保存并重写信笺</button></div>
    `);
    setTimeout(()=>$('#modalNickInput')?.focus(),50);
  }
  document.addEventListener('change',e=>{
    if(e.target.name==='gender'){gender=e.target.value;save();showDaily();}
    if(e.target.id==='showPosterName'){showPosterName=e.target.checked;poster();$('#showPosterName')?.focus({preventScroll:true});}
  });
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-action]');
    if(!b) return;
    const i=Number(b.dataset.i);
    switch(b.dataset.action){
      case 'retry': load(); break;
      case 'home': home(); break;
      case 'start': startTest();break;
      case 'reset': reset(); break;
      case 'star': if(!$('.quiz')?.inert)toggleStar(); break;
      case 'answer': answer(b,i); break;
      case 'back': if($('.quiz')?.inert) break; if(step){step--;save();quiz();}else home(); break;
      case 'report': letterOpen=false; report(i); break;
      case 'open-letter': unlock('letter');letterOpen=true; refreshLetterSection(); break;
      case 'fold-letter': letterOpen=false; refreshLetterSection(); break;
      case 'copy-letter': {
        const letter=Letter.compose(results[current], ideal, recordNow.n);
        try {
          await navigator.clipboard.writeText(letter.fullText);
          b.textContent='✓ 已复制到剪贴板';
          setTimeout(()=>{if(b.isConnected) b.textContent='复制信笺全文';},2000);
        } catch {
          b.textContent='请长按信笺文字复制';
        }
        break;
      }
      case 'edit-nick': editNickModal(); break;
      case 'save-nick': {
        const val=$('#modalNickInput')?.value || '';
        nickname=val.trim().slice(0,12);recordNow.n=nickname;writeLocal(journalKey,collection);
        if(mode==='duo')writeLocal(key,{gender,nickname,...soloDraft});
        else save();
        modal.close();
        letterOpen=true;
        refreshLetterSection();
        break;
      }
      case 'poster': showPosterName=false;poster();break;
      case 'history':journal();break;
      case 'replay':modal.close();showRecord(collection.history[i]);break;
      case 'clear':popup('清除本机记录？','<p>这会移除本浏览器保存的答卷、印章、称呼和进度。已下载的海报会保留。</p><button class="primary wide" data-action="clear-yes">确认清除</button>');break;
      case 'clear-yes':{
        let cleared=true;
        for(const k of [key,prefKey,journalKey,'sakura.quiz.v1','sakura.duo.progress']){
          try{localStorage.removeItem(k)}catch{cleared=false}
        }
        soloDraft=duoDraft=null;mode='solo';peer=null;target='';nickname='';gender='female';answers=[];step=0;starred=[];collection={awards:[],met:[],history:[]};recordNow=ideal=results=null;
        home();toast(cleared?'已清除足迹和进度':'未能清除全部记录，请在浏览器设置中清除本站数据');break;
      }
      case 'daily':daily();break;
      case 'theme':posterTheme=b.dataset.value;poster();break;
      case 'shape':posterShape=b.dataset.value;poster();break;
      case 'mode':changeMode(b.dataset.value);home();break;
      case 'pick':openPicker();break;
      case 'more':shown+=30;grid();break;
      case 'target':
        changeMode('target');target=roster[i].id;savePair();home();break;
      case 'share':
        if(navigator.share){
          try{await navigator.share({title:'樱花坡道的邂逅',text:shareMessage(),url:ROOT_URL})}
          catch(err){if(err.name!=='AbortError')await copyText(shareMessage()+'\n'+ROOT_URL,b)}
        }else await copyText(shareMessage()+'\n'+ROOT_URL,b);
        break;
      case 'copy-result':await copyText(shareMessage()+'\n'+ROOT_URL,b);break;
      case 'compare':{
        const c=roster[i], hit=results.findIndex(r=>r.c.id===c.id);
        if(hit<0){if(results.length>=7)results.pop();results.push(Matcher.compare(ideal,c))}
        letterOpen=false;report(hit<0?results.length-1:hit);break;
      }
      case 'copy-duo':await copyText(`我们的相处偏好相似度是 ${$('.duo-score b').textContent}，你也来试试吧。\n${ROOT_URL}`,b);break;
      case 'invite':await copyText(ROOT_URL+'#pair='+pack(peer),b);break;
      case 'code':await copyText(pack(peer),b);break;
      case 'handoff':handoff();break;
      case 'forget':
        if(answers.length||starred.length){
          popup('要结束本次双人测试吗？','<p>第一份答卷和第二位的答题进度都会移除。单人进度与往期报告会保留。</p><button class="primary wide" data-action="forget-confirmed">确认移除</button>');
          break;
        }
        // With no second draft, the explicitly labelled removal is sufficient.
      case 'forget-confirmed':peer=null;answers=[];starred=[];step=0;save();savePair();home();break;
      case 'join':
        popup('接受朋友的邀请','<label for="duo-code">粘贴邀请码或邀请链接</label><input class="nick-input" id="duo-code" maxlength="200" autocomplete="off"><p id="join-error" role="alert"></p><button class="primary wide" data-action="accept">加入双人合拍</button>');break;
      case 'accept':{
        const r=unpack($('#duo-code').value.trim().split('#pair=').pop());
        if(!r){$('#join-error').textContent='没有读到完整的邀请码，请再核对一次。';break}
        acceptPair(r);break;
      }
      case 'replace-pair':{
        const r=unpack(b.dataset.code);
        if(r)acceptPair(r,true);
        break;
      }
      case 'info':
        popup('关于这场邂逅',`<p>收录 ${roster.length} 位角色，来自 ${workCount()} 部作品。人物与图片资料可在角色档案中查阅 Bangumi 等来源。相处设想、信笺和数值是本测试的原创解读。</p>
        <h3>契合度怎么算？</h3><p>十维偏好占 58%，标签共鸣占 42%，另会考虑明确排斥的特质。最多三道重点题，每道按 2.2 倍计入。结果经过换算，仅供娱乐，分数不代表现实中的恋爱概率。</p>
        <h3>隐私与分享</h3><p>匹配在浏览器里完成。答卷保存在这台设备上，可在足迹中清除。海报默认隐藏称呼，扫码只会打开首页。双人邀请会把第一份答卷编码给对方，请只发给信任的人。</p>`);break;

      case 'codex': choosing=false;shown=30;search='';filter='all';scroll=0;codex();break;
      case 'list': codex(); break;
      case 'filter': shown=30;filter=b.dataset.g;scroll=0;codex();break;
      case 'profile': scroll=modal.scrollTop;profile(i);break;
      case 'art': popup('樱花坡道','<img class="full" src="assets/katou-megumi-hero.jpg" alt="加藤惠">',modal.open);break;
      case 'close': modal.close();break;
    }
  });
  window.addEventListener('hashchange',receiveHash);
  restore();
  load();
})();
