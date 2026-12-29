'use strict';
async function drawPoster({c,score,points,matched}) {
  const img=new Image();
  img.src=c.image;
  await img.decode();
  const canvas=document.createElement('canvas');
  canvas.width=900;
  canvas.height=1500;
  const ctx=canvas.getContext('2d');
  const plum='#422e39', rose='#ce4d70', gold='#ac7040';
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
  const sky=ctx.createLinearGradient(0,0,900,1500);
  sky.addColorStop(0,'#ffdfeb');
  sky.addColorStop(.5,'#fff6e9');
  sky.addColorStop(1,'#fbd1dd');
  rect(0,0,900,1500,0,sky);
  rect(32,32,836,1436,36,'#fffaf8');
  text('樱 花 坡 道 的 邂 逅   ✦   纪 念 签 文',450,104,31,rose);
  ctx.save();
  rect(72,148,756,584,32,'#ffeef2');
  ctx.clip();
  const scale=Math.max(756/img.width,584/img.height);
  const w=img.width*scale,h=img.height*scale;
  ctx.drawImage(img,450-w/2,148+(584-h)*.15,w,h);
  ctx.restore();
  for(let i=0;i<22;i++){
    ctx.beginPath();
    ctx.ellipse(i%2?74+i%5*8:826-i%5*8,100+i*62,9,20,i*.7,0,Math.PI*2);
    ctx.fillStyle='rgba(247,158,184,.45)';
    ctx.fill();
  }
  rect(202,685,496,86,43,rose);
  text('灵魂契合度  '+score.toFixed(1)+'%',450,742,43,'white',460,true);
  text(c.name,450,855,64,plum,710,true);
  text('《'+c.anime+'》',450,912,32,gold,680);
  text('“'+c.quote+'”',450,992,35,plum,704);
  text('—  原创角色独白  —',450,1035,22,gold);
  const traits=[...new Set([...points,...matched.map(t=>Quiz.tags[t]),...c.moePoints])];
  text(traits.slice(0,4).map(t=>'#'+t).join('   '),450,1118,30,rose,700);
  Matcher.radar(c.dims).forEach((v,i)=>{
    const x=108+i%2*357,y=1190+Math.floor(i/2)*66;
    text(Matcher.axes[i],x+57,y,26);
    rect(x+130,y-19,175,16,8,'#f6e4df');
    rect(x+130,y-19,17.5*v,16,8,i%2?'#e6a96e':'#ea809a');
  });
  text('✦    S A K U R A    S L O P E    ✦',450,1414,24,gold);
  return canvas.toDataURL('image/png');
}
