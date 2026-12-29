'use strict';
async function drawPoster(result, ideal, nickname='') {
  const {c, score, points, matched, subScores} = result;
  const img = new Image();
  img.src = c.image;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1560;
  const ctx = canvas.getContext('2d');
  const plum = '#422e39', rose = '#ce4d70', gold = '#ac7040';
  function rect(x,y,w,h,r,color){
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.fillStyle=color;
    ctx.fill();
  }
  function text(str,x,y,size,color=plum,max=760,bold=false){
    ctx.textAlign='center';
    ctx.font=(bold?'bold ':'')+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle=color;
    ctx.fillText(str,x,y,max);
  }
  const sky=ctx.createLinearGradient(0,0,900,1560);
  sky.addColorStop(0,'#ffdfeb');
  sky.addColorStop(.5,'#fff6e9');
  sky.addColorStop(1,'#fbd1dd');
  rect(0,0,900,1560,0,sky);
  rect(32,32,836,1496,36,'#fffaf8');
  const nick = String(nickname||'').trim().slice(0,12);
  text(nick ? `${nick} 的 樱 花 坡 道 邂 逅 签 文` : '樱 花 坡 道 的 邂 逅   ✦   纪 念 签 文',450,98,30,rose,760,true);
  ctx.save();
  rect(72,138,756,568,32,'#ffeef2');
  ctx.clip();
  const scale=Math.max(756/img.width,568/img.height);
  const w=img.width*scale,h=img.height*scale;
  ctx.drawImage(img,450-w/2,138+(568-h)*.15,w,h);
  ctx.restore();
  for(let i=0;i<22;i++){
    ctx.beginPath();
    ctx.ellipse(i%2?74+i%5*8:826-i%5*8,100+i*64,9,20,i*.7,0,Math.PI*2);
    ctx.fillStyle='rgba(247,158,184,.45)';
    ctx.fill();
  }
  rect(192,664,516,86,43,rose);
  text('灵魂契合度  '+score.toFixed(1)+'%',450,721,42,'white',480,true);
  text(c.name,450,828,62,plum,710,true);
  text(`《${c.anime}》 · ${c.archetype}`,450,882,29,gold,740);
  if(ideal && ideal.persona){
    rect(126,912,648,54,27,'#fff0f4');
    text(`你的恋爱人格：${ideal.persona.title}`,450,948,26,rose,610,true);
  }
  if(subScores){
    text(`同频共鸣 ${subScores.harmony}%   ✦   互补张力 ${subScores.chemistry}%   ✦   萌点契合 ${subScores.affinity}%`,450,1008,24,gold,740);
  }
  text('“'+c.quote+'”',450,1072,33,plum,710);
  const traits=[...new Set([...points,...matched.map(t=>Quiz.tags[t]),...c.moePoints])];
  text(traits.slice(0,4).map(t=>'#'+t).join('   '),450,1144,29,rose,720);
  Matcher.radar(c.dims).forEach((v,i)=>{
    const x=108+i%2*357,y=1222+Math.floor(i/2)*66;
    text(Matcher.axes[i],x+57,y,25);
    rect(x+130,y-19,175,16,8,'#f6e4df');
    rect(x+130,y-19,17.5*v,16,8,i%2?'#e6a96e':'#ea809a');
  });
  text('✦   itat0o.github.io/sakura-slope-partner   ✦',450,1472,23,gold,720);
  return canvas.toDataURL('image/png');
}
