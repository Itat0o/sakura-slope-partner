'use strict';
// Keep the portrait, the user's name and the QR matrix on the device.
async function drawPoster(result,ideal,nick,shape='vertical',theme='photo',homeUrl='https://itat0o.github.io/sakura-slope-partner/'){
  const {c,score}=result, img=new Image();
  const loaded=new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject});
  img.src=c.image;
  await loaded;
  const [W,H]=({vertical:[1080,1620],wide:[1560,900],square:[1200,1200]})[shape];
  const land=shape==='wide',square=shape==='square',letter=theme==='letter';
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const g=canvas.getContext('2d'),ink='#392738',rose=letter?'#99455a':'#ab315d',muted=letter?'#886143':'#835a69';
  const family='"PingFang SC","Microsoft YaHei",sans-serif';
  const serif='"Songti SC","Noto Serif CJK SC","STSong","SimSun",serif';
  const paper=letter?'#fffaf0':'#fffcfc',tint=letter?'#fae4cc':'#ffe0e9',rule=letter?'#e5c3a8':'#ebc6d0';

  function box(x,y,w,h,r,fill,clip=false){
    g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
    g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
    if(clip)g.clip();else{g.fillStyle=fill;g.fill()}
  }
  function gradient(x,y,w,h,a,b){
    const grad=g.createLinearGradient(x,y,x+w,y+h);
    grad.addColorStop(0,a);grad.addColorStop(1,b);return grad;
  }
  function text(str,x,y,size,max,color=ink,bold=false,align='left',face=family){
    g.fillStyle=color;g.textAlign=align;
    do{g.font=(bold?'bold ':'')+size--+'px '+face}while(size>18&&g.measureText(str).width>max);
    g.fillText(str,x,y,max);
  }
  function blossom(x,y,r,color,rotation=0){
    g.save();g.translate(x,y);g.rotate(rotation);g.scale(r,r);
    g.fillStyle=color;
    for(let i=0;i<5;i++){
      g.beginPath();g.moveTo(0,0);
      g.bezierCurveTo(-.23,-.08,-.55,-.74,-.14,-1);
      g.lineTo(0,-.8);g.lineTo(.14,-1);
      g.bezierCurveTo(.55,-.74,.23,-.08,0,0);g.fill();
      g.rotate(2*Math.PI/5);
    }
    g.beginPath();g.arc(0,0,.12,0,2*Math.PI);g.fillStyle=paper;g.fill();
    g.restore();
  }

  // Keep each local illustration whole, including tall portraits and landscape scenes.
  const margin=64,px=margin,py=land?140:151;
  const pw=land?520:square?468:W-margin*2,ph=land?696:square?596:636;
  g.fillStyle=gradient(0,0,W,H,letter?'#efd7b5':'#ffdbe3',letter?'#b96e76':'#dc7398');
  g.fillRect(0,0,W,H);
  box(21,21,W-42,H-42,36,paper);
  if(letter){
    box(65,67,60,44,6,rose);
    g.lineWidth=4;g.strokeStyle=paper;
    g.beginPath();g.moveTo(63,70);g.lineTo(95,90);g.lineTo(127,70);g.stroke();
    blossom(95,93,11,paper);
  }else blossom(95,90,30,rose,-.2);
  text('樱 花 坡 道 的 邂 逅',145,105,39,W*.5,rose,true);
  text(letter?'LETTER    /    情书摘录':'SAKURA    /    契合签文',W-margin,102,28,W*.36,muted,false,'right');
  g.save();box(px,py,pw,ph,24,'',true);
  g.fillStyle=gradient(px,py,pw,ph,tint,letter?'#f4cbbd':'#f2bace');
  g.fillRect(px,py,pw,ph);
  const scale=Math.min((pw-40)/img.width,(ph-40)/img.height);
  const iw=img.width*scale,ih=img.height*scale,ix=px+(pw-iw)/2,iy=py+(ph-ih)/2;
  blossom(px+44,py+59,132,'#ffffff80',.33);
  blossom(px+pw-42,py+ph-40,147,'#ffffff70',-.26);
  blossom(px+pw-54,py+98,39,'#ffffffcc',.47);
  blossom(px+70,py+ph-101,43,'#ffffffcc',-.15);
  blossom(px+pw-119,py+46,14,'#ffffffcc');
  blossom(px+96,py+ph-187,16,'#ffffffad');
  box(ix-8,iy-8,iw+16,ih+16,15,'#fff');
  g.drawImage(img,ix,iy,iw,ih);g.restore();

  const x=land?640:square?586:margin,w=W-margin-x,top=land?185:square?228:852;
  text('致  '+(nick.trim()||'你'),x,top,34,w,rose);
  text(c.name,x,top+94,land?76:82,w,ink,true);
  text('《'+c.anime+'》',x-8,top+151,34,w+8,muted);
  const a=land?389:square?469:1080;
  const b=square?x:x+Math.round(w*.42),t=square?623:a;
  if(!square){g.fillStyle=rule;g.fillRect(b-50,a-20,2,84)}
  text('契 合 度',x,a,28,w,muted);
  text(score.toFixed(1)+'%',x,a+69,63,square?w:w*.34,rose,true);
  text('你的恋爱人格',b,t,28,W-margin-b,muted);
  text(ideal.persona.title,b,t+64,42,W-margin-b,ink,true);

  // The closing line stands alone and can be printed without cutting off a sentence.
  const closing=letter?Letter.compose(result,ideal,nick).paragraphs.slice(-1)[0]:'';
  const sentence=letter?closing.match(/[^。！？]+[。！？]$/)?.[0]||c.quote:c.quote;
  const left=land?x:margin,width=W-margin-left,y=land?534:square?814:1225;
  const max=width-90;
  let size=land?36:40;
  g.font='bold '+size+'px '+serif;
  const lines=[sentence];
  if(g.measureText(sentence).width>max){
    const chars=Array.from(sentence),mid=Math.ceil(chars.length/2);
    let split=mid,distance=Math.min(4,chars.length*.2);
    for(let i=1;i<chars.length;i++){
      if(/[，、。！？]/.test(chars[i-1])&&Math.abs(mid-i)<=distance){
        split=i;distance=Math.abs(mid-i);
      }
    }
    while(/[，、。！？…—]/.test(chars[split]))split++;
    lines.splice(0,1,chars.slice(0,split).join(''),chars.slice(split).join(''));
    while(size>20&&lines.some(s=>g.measureText(s).width>max))g.font='bold '+(--size)+'px '+serif;
  }
  const center=left+width/2;
  text('“',left,y+6,75,45,rose,false,'left','Georgia,serif');
  text('”',left+width,y+6,75,45,rose,false,'right','Georgia,serif');
  lines.forEach((s,i)=>text(s,center,y+size*.38+(i-(lines.length-1)/2)*size*1.38,size,max,ink,true,'center',serif));

  // Four white modules on all sides, with integer pixels for the QR code.
  const matrix=SakuraQR(homeUrl),n=matrix.length,cell=land?5:6,side=(n+8)*cell;
  const footer=H-(land?289:319),leftQR=W-50-side,topQR=H-44-side;
  g.strokeStyle=rule;g.lineWidth=2;g.setLineDash([10,9]);
  g.beginPath();g.moveTo(left,footer);g.lineTo(W-margin,footer);g.stroke();
  const ty=footer+(H-22-footer)/2,room=leftQR-left-15;
  text(letter?'原创同人信笺  /  节选':'原创角色独白',left,ty-56,27,room,muted);
  text('扫码，看看你会遇见谁',left,ty+12,land?37:42,room,rose,true);
  text(homeUrl.replace(/^https?:\/\//,''),left,ty+74,27,room,ink);
  g.fillStyle='#fff';g.fillRect(leftQR,topQR,side,side);
  g.fillStyle='#251523';
  matrix.forEach((row,y)=>row.forEach((on,col)=>{if(on)g.fillRect(leftQR+(col+4)*cell,topQR+(y+4)*cell,cell,cell)}));
  return canvas.toDataURL('image/png');
}
