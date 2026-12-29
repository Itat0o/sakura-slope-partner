'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {pipeline,Readable} = require('node:stream');
const {createGzip} = require('node:zlib');
const roster = require('../data/characters.json');
const {questions} = require('../js/questions');
const root = path.resolve(__dirname,'..');
const mime = {
  '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json',
  '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.webp':'image/webp',
  '.svg':'image/svg+xml', '.ico':'image/x-icon'
};
// Retain the local profile endpoints for older clients.
const details = new Map();
const index = roster.map(c=>{
  const {id,summary,loveStyle,quote,sourceUrls}=c;
  details.set('/api/profile/'+id,JSON.stringify({summary,loveStyle,quote,sourceUrls}));
  const {name,nameJp,aliases,anime,gender,cv,birthday,height,archetype,moePoints,canonTags,dims,image,heroImage}=c;
  return {id,name,nameJp,aliases,anime,gender,cv,birthday,height,archetype,moePoints,canonTags,dims,image,heroImage};
});
const api = new Map([
  ['/api/health',JSON.stringify({ok:true,characterCount:roster.length,questionCount:questions.length})],
  ['/api/roster',JSON.stringify(index)], ...details
]);

function serve(req,res) {
  const fail = code => { res.writeHead(code); res.end(); };
  if(!['GET','HEAD'].includes(req.method)) {
    res.setHeader('Allow','GET, HEAD');
    return fail(405);
  }
  let url;
  try { url=decodeURIComponent(req.url.split('?')[0]); } catch { return fail(400); }
  if(!url.startsWith('/') || /[\\:\0]/.test(url) || url.split('/').includes('..')) return fail(400);
  url=url.replace(/^\/sakura-slope-partner\//,'/');
  function send(type,size,open) {
    const text=type.startsWith('text/')||type==='application/json'||type==='image/svg+xml';
    const gzip=text && size>256 && /(?:^|,)\s*gzip\s*(?:;\s*q=(?!0(?:\.0*)?\s*(?:,|$))[\d.]+)?\s*(?:,|$)/i.test(req.headers['accept-encoding']||'');
    res.setHeader('Content-Type',type+(text?'; charset=utf-8':''));
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Cache-Control',url==='/api/health'?'no-store':text?'no-cache':'public, max-age=86400');
    if(text) res.setHeader('Vary','Accept-Encoding');
    if(gzip) res.setHeader('Content-Encoding','gzip');
    else res.setHeader('Content-Length',size);
    if(req.method==='HEAD') return res.end();
    pipeline(open(),...(gzip?[createGzip()]:[]),res,err=>{
      if(err && !res.destroyed) res.destroy(err);
    });
  }
  if(api.has(url)){
    const body=api.get(url);
    return send(mime['.json'],Buffer.byteLength(body),()=>Readable.from([body]));
  }
  if(url!=='/'&&url!=='/index.html'&&!/^\/(?:assets|data|images|css|js)\//.test(url))return fail(404);
  const file=path.resolve(root,url==='/'?'index.html':'.'+url);
  const type=mime[path.extname(file).toLowerCase()];
  if(!file.startsWith(root+path.sep)||!type) return fail(404);
  fs.stat(file,(err,stat)=>{
    if(err||!stat.isFile()) return fail(404);
    send(type,stat.size,()=>fs.createReadStream(file));
  });
}
const server=http.createServer(serve);
if(require.main===module) server.listen({port:Number(process.env.PORT)||18930,host:'127.0.0.1'},()=>{
  console.log('Listening on http://127.0.0.1:'+server.address().port+'/sakura-slope-partner/');
});
module.exports=server;
