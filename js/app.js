'use strict';
(() => {
  const $=s=>document.querySelector(s);
  const app=$('#app'), modal=$('#modal');
  const {questions,dimensions,labels,tags}=Quiz;
  const key='sakura.quiz.v2';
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
      const staticHost=/\.github\.io$|\.pages\.dev$|\.netlify\.app$/i.test(location.hostname);
      roster=await (staticHost?json('data/characters.json'):json('api/roster').catch(()=>json('data/characters.json')));
      if(!Array.isArray(roster)||!roster.length) throw Error();
      $('.book').disabled=false;
      $('#bookLabel').textContent=roster.length+' 角色图鉴';
      home();
    } catch {
      app.innerHTML='<p class="center">角色手册加载失败。<button data-action="retry">点击重试</button></p>';
    }
  }
  async function details(c){
    if(c.summary) return;
    try { Object.assign(c,await json('api/profile/'+c.id)); }
    catch { (await json('data/characters.json')).forEach((data,i)=>Object.assign(roster[i],data)); }
  }
  function restore(){
    try{
      const s=JSON.parse(localStorage.getItem(key) || localStorage.getItem('sakura.quiz.v1'));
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
    display($('#landing').innerHTML);
    $('input[value="'+gender+'"]').checked=true;
    const nickEl=$('#nickInput');
    if(nickEl){
      nickEl.value=nickname;
      nickEl.oninput=()=>{nickname=nickEl.value.slice(0,12);save();};
    }
    $('#total').textContent='收录 '+roster.length+' 位高人气动漫角色';
    $('[data-action=start]').innerHTML=(answers.length?'继续上次未完成的第 '+(step+1)+' 题':'开始邂逅')+' <span>→</span>';
    $('#resume').innerHTML=answers.length?'<button class="link" data-action="reset">重新开始</button>':'';
  }
  function reset(){
    answers=[]; starred=[]; step=0; starNotice='';
    save(); quiz();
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
      <div class="row"><b class="pill">第 ${chapter+1} 章 · ${q.chapter}</b><strong>${String(step+1).padStart(2,'0')} / 25</strong></div>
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
      starNotice='已将本题设为双倍权重核心题';
    }
    save();
    const wrap=$('.quiz-tools');
    if(wrap) wrap.innerHTML=`${renderStarBtn()}<span class="star-hint" id="starHint">${esc(starNotice)}</span>`;
    starNotice='';
  }
  function answer(button,i){
    if($('.quiz').inert) return;
    $('.quiz').inert=true;
    $('.picked')?.classList.remove('picked');
    button.classList.add('picked');
    answers[step++]=i;
    if(step===questions.length){
      ideal=Matcher.profile(answers, starred);
      results=Matcher.rank(roster,ideal,gender).slice(0,6);
      letterOpen=false;
      answers=[]; starred=[]; step=0;
    }
    save();
    timer=setTimeout(()=>{
      if(step) return quiz();
      display('<div class="reveal center"><img src="assets/sakura.svg" alt=""><h2>正在为你书写恋爱报告与专属信笺…</h2></div>');
      timer=setTimeout(()=>report(0),1100);
    },220);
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
    return `<h3>原著角色档案</h3><p>${c.summary}</p>
      ${Object.entries(c.sourceUrls).map(([k,url])=>`<a href="${encodeURI(url)}" target="_blank" rel="noopener noreferrer">${k==='bangumi'?'Bangumi':'萌娘百科'} ↗</a>`).join('')}`;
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
    for(const t of ideal.strongest){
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
        ? `你看重${preferences[t]}，这与${r.c.name}原著中的「${tags[t]}」特质高度契合。`
        : `你看重${preferences[t]}；对照本题关联的「${name}」维度，你的理想值是 ${ideal.U[related].toFixed(1)}，TA 的设定值是 ${r.c.dims[related]}。`;
      return `<li><b>第 ${index+1} 题 · ${tags[t]}${isStar?' <span class="pill gold-pill">♥ 核心关键题</span>':''}</b><p>${ideal.picks[index].text}</p>${line}</li>`;
    }).join('');
  }
  function renderPersonaCard(r){
    const p=ideal.persona, sub=r.subScores||{harmony:90,chemistry:90,affinity:88};
    return `<section class="persona-card">
      <div class="persona-head">
        <div class="persona-title">你的恋爱人格：${p.title}</div>
        <span class="pill gold-pill">${p.badge}</span>
      </div>
      <p class="persona-desc">${p.desc}</p>
      <div class="subscores">
        <div class="sub-bar"><span>同频共鸣</span><strong>${sub.harmony}%</strong><div><i style="width:${sub.harmony}%"></i></div></div>
        <div class="sub-bar"><span>互补张力</span><strong>${sub.chemistry}%</strong><div><i style="width:${sub.chemistry}%"></i></div></div>
        <div class="sub-bar"><span>萌点契合</span><strong>${sub.affinity}%</strong><div><i style="width:${sub.affinity}%"></i></div></div>
      </div>
    </section>`;
  }
  function renderLetterBox(r){
    const c=r.c;
    const nick=nickname.trim();
    if(!letterOpen){
      return `<section class="letter-wrap" id="letterSection">
        <button class="envelope" data-action="open-letter" aria-expanded="false">
          <div class="wax-seal">❀</div>
          <div class="eyebrow">PERSONAL LOVE LETTER</div>
          <h3>来自 ${c.name} 的专属情书</h3>
          <p>致 ${esc(nick||'你')} · 轻触樱花火漆印章拆开亲笔信笺</p>
        </button>
      </section>`;
    }
    const letter=Letter.compose(r, ideal, nick);
    return `<section class="letter-wrap" id="letterSection">
      <div class="letter-paper">
        <div class="letter-top">
          <div class="letter-salute">${esc(letter.salutation)}</div>
          <span class="pill gold-pill">${letter.styleName}</span>
        </div>
        <div class="letter-body">
          ${letter.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}
        </div>
        ${letter.ps?`<div class="letter-ps">${esc(letter.ps)}</div>`:''}
        <div class="letter-sign">
          <b>—— ${esc(letter.signOff)}</b>
          <small>${esc(letter.stamp)}</small>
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
      <h2>与 ${r.c.name} 的四季恋爱剧本</h2>
      <div class="seasons-grid">
        ${sList.map(s=>`<div class="season-card"><h4>${s.season}</h4><p>${s.text}</p></div>`).join('')}
      </div>
      <h2>专属恋爱攻略手册</h2>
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
  async function report(i){
    current=i;
    const r=results[i],c=r.c;
    display('<p class="center">正在翻开签文…</p>');
    const ticket=view;
    try { await details(c); }
    catch { if(view===ticket) app.innerHTML=`<button data-action="report" data-i="${i}">加载失败，点击重试</button>`; return; }
    if(view!==ticket) return;
    display(`<article class="report panel">
      <div class="row"><b>灵魂契合报告 · #${i+1}</b><strong>灵魂契合度 ${percent(r)}</strong></div>
      ${identity(c)}
      <blockquote>“${c.quote}”<small>角色心声独白</small></blockquote>
      ${renderPersonaCard(r)}
      ${renderLetterBox(r)}
      <button class="primary" data-action="poster">生成纪念签文海报</button>
      <h2>为什么是 TA · 设定契合解析</h2>
      <div class="analysis"><div><h3>命中萌点与设定标签</h3>
      ${pills([...new Set([...r.points,...r.matched.map(t=>tags[t])])])||'本次契合主要来自深层性格同频。'}
      <h3>原著萌点</h3>${pills(c.moePoints)}</div><div>${radar(c)}</div></div>
      <h3>相处日常与答题回响</h3><p>${c.loveStyle}</p><ul>${explain(r)}</ul>
      ${renderSeasonsAndGuide(r)}
      ${bio(c)}
      <h2>其他高契合度灵魂候补</h2><div class="runners">
      ${results.map((other,j)=>j===i?'':`<button data-action="report" data-i="${j}">${portrait(other.c)}
        <b>#${j+1} · ${percent(other)}</b>${other.c.name}<small>《${other.c.anime}》</small>
        <span class="pill">${other.points[0]||other.c.moePoints[0]}</span></button>`).join('')}</div>
      <button class="link" data-action="home">← 返回首页 · 再测一次</button></article>`);
  }
  function refreshLetterSection(){
    const el=$('#letterSection');
    if(el && results && results[current]) el.outerHTML=renderLetterBox(results[current]);
  }
  function popup(title,html,back=false){
    detailView++;
    modal.innerHTML=`<div class="row sticky"><h2>${title}</h2><button class="link" data-action="${back?'list':'close'}">${back?'← 返回图鉴':'关闭 ×'}</button></div>${html}`;
    if(!modal.open) modal.showModal();
    modal.scrollTop=0;
  }
  function grid(){
    const query=search.trim().toLowerCase();
    const found=roster.filter(c=>(filter==='all'||filter===c.gender)&&
      [c.name,c.nameJp,c.anime,...(c.aliases||[]),...c.moePoints,...c.canonTags.map(t=>tags[t])].join(' ').toLowerCase().includes(query));
    $('#count').textContent=found.length+' 位';
    $('#grid').innerHTML=found.map(c=>`<button data-action="profile" data-i="${roster.indexOf(c)}">${portrait(c)}${c.name}<small>${c.anime}</small></button>`).join('')||'<p>没有找到角色</p>';
  }
  function codex(){
    popup(roster.length+' 角色全图鉴',`<input type="search" placeholder="搜索角色、作品或萌点" aria-label="搜索角色、作品或萌点">
      <div class="filters">${['all','female','male'].map((g,i)=>`<button data-action="filter" data-g="${g}" aria-pressed="${g===filter}">${['全部','女生','男生'][i]}</button>`).join('')}<small id="count"></small></div>
      <div id="grid"></div>`);
    const input=$('input[type=search]');
    input.value=search;
    input.oninput=()=>{search=input.value;grid();};
    grid();
    modal.scrollTop=scroll;
  }
  async function profile(i){
    const c=roster[i];
    popup(c.name,'加载中…',true);
    const ticket=detailView;
    try {await details(c);}
    catch {if(ticket===detailView) popup('加载失败','请返回图鉴重试',true);return;}
    if(ticket!==detailView||!modal.open) return;
    popup('角色档案',`${identity(c)}${pills(c.moePoints)}${bio(c)}<h3>十维设定</h3>
      ${dimensions.map((d,j)=>`<div class="meter">${labels[j]}<div><i style="width:${10*c.dims[d]}%"></i></div>${c.dims[d]}</div>`).join('')}`,true);
  }
  async function poster(){
    popup('纪念签文','正在绘制…');
    const ticket=detailView;
    try{
      const url=await drawPoster(results[current], ideal, nickname);
      if(!modal.open||ticket!==detailView) return;
      popup('纪念签文',`<div class="center">长按图片保存　<a download="樱花坡道签文_${results[current].c.name}.png" href="${url}">下载海报 ↓</a></div><img class="poster" src="${url}" alt="契合度纪念签文">`);
    }catch{if(modal.open&&ticket===detailView) popup('绘制失败','请检查图片加载后重试。');}
  }
  function editNickModal(){
    popup('定制专属情书称呼',`
      <div class="nick-box">
        <label class="nick-label" for="modalNickInput">希望 ${esc(results[current].c.name)} 在信里怎么称呼你？</label>
        <input id="modalNickInput" class="nick-input" type="text" maxlength="12" value="${esc(nickname)}" placeholder="例如：阿昊 / 旅人">
      </div>
      <div style="margin-top:14px"><button class="primary" data-action="save-nick">保存并重写信笺</button></div>
    `);
    setTimeout(()=>$('#modalNickInput')?.focus(),50);
  }
  document.addEventListener('change',e=>{
    if(e.target.name==='gender'){gender=e.target.value;save();}
  });
  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-action]');
    if(!b) return;
    const i=Number(b.dataset.i);
    switch(b.dataset.action){
      case 'retry': load(); break;
      case 'home': home(); break;
      case 'start': save(); quiz(); break;
      case 'reset': reset(); break;
      case 'star': toggleStar(); break;
      case 'answer': answer(b,i); break;
      case 'back': if(step){step--;save();quiz();}else home(); break;
      case 'report': letterOpen=false; report(i); break;
      case 'open-letter': letterOpen=true; refreshLetterSection(); break;
      case 'fold-letter': letterOpen=false; refreshLetterSection(); break;
      case 'copy-letter': {
        const letter=Letter.compose(results[current], ideal, nickname);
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
        nickname=val.trim().slice(0,12);
        save();
        modal.close();
        letterOpen=true;
        refreshLetterSection();
        break;
      }
      case 'poster': poster(); break;
      case 'codex': search='';filter='all';scroll=0;codex();break;
      case 'list': codex(); break;
      case 'filter': filter=b.dataset.g;scroll=0;codex();break;
      case 'profile': scroll=modal.scrollTop;profile(i);break;
      case 'art': popup('樱花坡道','<img class="full" src="assets/katou-megumi-hero.jpg" alt="加藤惠">',modal.open);break;
      case 'close': modal.close();break;
    }
  });
  restore();
  load();
})();
