// Single-process, in-memory referee. Run behind HTTPS on the same origin as the game.
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomInt, randomBytes } = require('node:crypto');
const html = fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
// The moonlit skin is optional; the classic page works without it.
const moonPath = path.join(__dirname,'moon.html'), moon = fs.existsSync(moonPath) ? fs.readFileSync(moonPath,'utf8') : '';
const templates = [...html.matchAll(/\['(\d{4})','(\d{4}(?: \d{4}){3})',/g)];
if (templates.length !== 10) throw Error('Check the puzzle templates in index.html');
const pools={easy:'0128',normal:'0123456789',hard:'345679'};
const validMode=mode=>['knockout','best','race'].includes(mode);
function puzzles(difficulty,mode,capacity){
  const pool = [], list = [];
  const count=mode==='best'?capacity+1:mode==='race'?3:1;
  while (list.length < count) {
    if(!pool.length)pool.push(...[...pools[difficulty]].map(i=>templates[i]));
    const idx = randomInt(pool.length);
    const [,solution,line] = pool[idx];
    const digits = [...'0123456789'];
    for(let i=9;i>0;i--){
      const j=randomInt(i+1); [digits[i],digits[j]]=[digits[j],digits[i]];
    }
    const map = text => text.replace(/\d/g,d=>digits[d]);
    const answer=map(solution);
    if(list.some(p=>p.answer===answer)) continue;
    const clues=map(line).split(' ').map(guess=>({
      guess, hits:[...guess].filter(d=>answer.includes(d)).length,
      exact:[...guess].filter((d,i)=>answer[i]===d).length
    }));
    // Keep the same substitution for the post-game board and its written solution.
    list.push({answer,clues,family:templates.indexOf(pool[idx]),digits:digits.join('')});pool.splice(idx,1);
  }
  return list;
}
const token = () => randomBytes(18).toString('hex');
function player(seat){
  return {seat,token:token(),score:0,ready:false,mask:'0000',seq:0,seen:Date.now(),retryAt:0};
}
function reject(status,message){throw Object.assign(new Error(message),{status})}
function send(res,object,status=200){
  if(res.destroyed||res.writableEnded)return;
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(object));
}
function createDuelServer({countdown=3000}={}){
  const rooms=new Map(), rates=new Map();
  function snapshot(r,i){
    const me=r.players[i],other=r.players.find(p=>p!==me);
    const racing=r.mode==='race',q=racing?me.score:r.round;
    const now=Date.now();
    // Only disclose settled puzzles. Racers can still be working on different questions.
    const settled=r.phase==='break'||r.phase==='over';
    return {room:r.id,mode:r.mode,version:r.version,match:r.match,phase:r.phase,
      difficulty:r.difficulty,capacity:r.capacity,seat:me.seat,winnerSeat:r.players[r.winner]?.seat??null,
      seats:r.players.map(({seat,score,ready,mask})=>({seat,score,ready,mask})),
      round:r.round+1,question:Math.min(3,q+1),turn:r.match+'-'+q,
      me:me.score,them:other?.score||0,ready:me.ready,otherReady:!!other?.ready,
      joined:r.players.length===r.capacity,mask:other?.mask||'0000',winner:r.winner===null?null:r.winner===i?'me':'them',
      elapsed:r.start?Math.max(0,(r.end||now)-r.start):0,remaining:r.phase==='countdown'?Math.max(0,r.start-now):0,
      retryMs:r.phase==='play'?Math.max(0,me.retryAt-now):0,
      clues:r.phase==='play'?r.questions[q].clues:undefined,
      results:settled?r.results:undefined};
  }
  function changed(r){
    r.version++;
    for(const notify of [...r.pending])notify();
  }
  function end(r){
    clearTimeout(r.timer);r.phase='closed';r.end=Date.now();rooms.delete(r.id);changed(r);
  }
  function newMatch(r,mode){
    const questions=puzzles(r.difficulty,mode,r.capacity);
    // A fresh turn also invalidates in-flight ready/answer requests for the old rules.
    Object.assign(r,{mode,questions,results:[],match:r.match+1,round:0,winner:null,start:0,end:0});
    for(const p of r.players)Object.assign(p,{score:0,ready:false,mask:'0000',seq:0,retryAt:0});
  }
  function start(r){
    r.phase='countdown';r.start=Date.now()+countdown;r.end=0;r.winner=null;
    for(const p of r.players)Object.assign(p,{mask:'0000',ready:false,seq:0,retryAt:0});
    r.timer=setTimeout(()=>{r.phase='play';r.start=Date.now();changed(r)},countdown);
  }
  function handle(d,res,ip){
    const now=Date.now();
    const action=d.action;
    if(action==='create'||action==='join'){
      const rate=rates.get(ip)||{since:now,n:0};
      if(now-rate.since>60000){rate.since=now;rate.n=0}
      rates.set(ip,rate);
      if(++rate.n>40)reject(429,'操作太频繁，请稍后再试');
    }
    if(action==='create'){
      if(!validMode(d.mode))reject(400,'请选择玩法');
      const {difficulty='normal',capacity=2}=d;
      if(typeof difficulty!=='string'||!Object.hasOwn(pools,difficulty))reject(400,'请选择难度');
      if(![2,3,4].includes(capacity))reject(400,'请选择 2 到 4 人');
      if(rooms.size>=500)reject(503,'房间已满，请稍后再试');
      let id; do{id=String(randomInt(100000,1000000))}while(rooms.has(id));
      const r={id,mode:d.mode,difficulty,capacity,players:[player(1)],questions:puzzles(difficulty,d.mode,capacity),version:1,match:1,round:0,
        phase:'lobby',start:0,end:0,winner:null,results:[],pending:new Set(),created:now,waitingSince:now};
      rooms.set(id,r);
      return send(res,{...snapshot(r,0),token:r.players[0].token});
    }
    const r=rooms.get(d.room);
    if(!r)reject(404,'房间不存在或已结束');
    if(action==='join'){
      if(r.phase!=='lobby'||r.players.length>=r.capacity)reject(409,'房间已满或已开局');
      const seat=[2,3,4].find(n=>!r.players.some(p=>p.seat===n));
      const guest=player(seat);
      r.players.push(guest);changed(r);
      return send(res,{...snapshot(r,r.players.length-1),token:guest.token});
    }
    const i=r.players.findIndex(p=>p.token===d.token);
    if(i<0)reject(403,'房间身份失效，请重新加入');
    const p=r.players[i];p.seen=now;
    const reply=()=>{
      const current=r.players.indexOf(p);
      if(current<0)return send(res,{phase:'closed',version:r.version});
      send(res,snapshot(r,current));
    };
    if(action==='leave'&&r.phase==='lobby'&&i!==0){
      r.players.splice(i,1);changed(r);return reply()
    }
    if(action==='leave'){end(r);return reply()}
    if(action==='poll'){
      if(d.version!==r.version)return reply();
      if(r.pending.size>=r.capacity*3)reject(429,'请关闭重复打开的页面');
      const finish=()=>{cleanup();reply()};
      const timeout=setTimeout(finish,10000);
      const cleanup=()=>{clearTimeout(timeout);r.pending.delete(finish)};
      res.once('close',cleanup);r.pending.add(finish);return;
    }
    const q=r.mode==='race'?p.score:r.round;
    if(action==='changeMode'){
      if(p.seat!==1)reject(403,'只有房主可以换模式');
      if(!validMode(d.mode))reject(400,'请选择玩法');
      if(!['lobby','over'].includes(r.phase))reject(409,'比赛已经开始，整场结束后才能换模式');
      if(d.turn!==r.match+'-'+q||d.phase!==r.phase)reject(409,'房间已更新，请重新选择');
      if(d.mode===r.mode)return reply();
      if(r.phase==='over')r.waitingSince=now;
      newMatch(r,d.mode);r.phase='lobby';
      changed(r);return reply();
    }
    if(d.turn!==r.match+'-'+q || d.phase!==r.phase)return reply();
    if(action==='ready' && ['lobby','break','over'].includes(r.phase)){
      if(!p.ready){
        p.ready=true;
        if(r.players.length===r.capacity&&r.players.every(x=>x.ready)){
          if(r.phase==='over'){
            newMatch(r,r.mode);
          }else if(r.phase==='break')r.round++;
          start(r);
        }
        changed(r);
      }
      return reply();
    }
    if(r.phase!=='play')return reply();
    if(action==='mask'){
      if(typeof d.mask!=='string'||!(/^[01]{4}$/).test(d.mask)||!Number.isSafeInteger(d.seq))reject(400,'格子状态无效');
      if(d.seq>p.seq){
        p.seq=d.seq;
        if(d.mask!==p.mask){p.mask=d.mask;changed(r)}
      }
      return reply();
    }
    if(action!=='submit'||typeof d.guess!=='string'||!/^\d{4}$/.test(d.guess)||new Set(d.guess).size!==4)reject(400,'请输入四个不同的数字');
    // Only this seat must wait. A retry during the wait never extends it.
    if(now<p.retryAt)return reply();
    if(r.questions[q].answer!==d.guess){
      p.retryAt=now+5000;
      return send(res,{...snapshot(r,i),wrong:true});
    }
    // No await between checking this turn and closing it: a late submission cannot also win.
    p.score++;p.mask='1111';
    if(r.mode==='race'&&p.score<3){
      p.seq=0;p.mask='0000';p.retryAt=0;
    }else{
      r.winner=i;r.end=now;
      const review=({answer,family,digits})=>({answer,family,digits});
      if(r.mode==='race')r.results=r.questions.map(review);
      else r.results.push({...review(r.questions[q]),winnerSeat:p.seat});
      r.phase=r.mode==='best'&&p.score<2?'break':'over';
    }
    changed(r);reply();
  }
  const gc=setInterval(()=>{
    const now=Date.now();
    for(const r of rooms.values()){
      if(r.phase==='lobby'){
        const remaining=r.players.filter(p=>p.seat===1||now-p.seen<=90000);
        if(remaining.length!==r.players.length){r.players=remaining;changed(r)}
      }
      if(now-r.created>7200000||r.players.some(p=>now-p.seen>90000)||
         (r.phase==='lobby'&&now-r.waitingSince>900000))end(r);
    }
    for(const [ip,rate] of rates)if(now-rate.since>60000)rates.delete(ip);
  },10000);
  gc.unref();
  const referee=text=>Buffer.from(text.replace('<html lang="zh-CN">','<html lang="zh-CN" data-referee>'));
  const pages={'/':referee(html),'/index.html':referee(html)};
  if(moon)pages['/moon.html']=referee(moon);
  const server=http.createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    const url=req.url.split('?')[0];
    if(Object.prototype.hasOwnProperty.call(pages,url)&&['GET','HEAD'].includes(req.method)){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});
      return res.end(req.method==='GET'?pages[url]:undefined);
    }
    if(req.method!=='POST'||url!=='/duel')return send(res,{error:'找不到页面'},404);
    try{
      if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)reject(403,'来源无效');
      if(process.env.GAME_ORIGIN&&req.headers.origin!==process.env.GAME_ORIGIN)reject(403,'来源无效');
      if(req.headers['content-type']!=='application/json')reject(415,'格式无效');
      let body='';
      for await(const chunk of req){body+=chunk;if(body.length>1024)reject(413,'请求过长')}
      const d=JSON.parse(body);
      if(!d||typeof d!=='object')reject(400,'参数无效');
      const addr=req.socket.remoteAddress;
      // Only the private Unix socket accepts the client address set by Caddy.
      const ip=addr||req.headers['x-real-ip']||'local';
      handle(d,res,ip);
    }catch(e){send(res,{error:e.status?e.message:'请求无效'},e.status||400)}
  });
  server.on('close',()=>{clearInterval(gc);for(const r of rooms.values())clearTimeout(r.timer)});
  return server;
}
module.exports={createDuelServer};
if(require.main===module){
  const socket=process.env.GAME_SOCKET;
  if(socket){
    if(fs.existsSync(socket)&&fs.lstatSync(socket).isSocket())fs.unlinkSync(socket);
    process.umask(0o007);
    createDuelServer().listen(socket,()=>console.log('房间服务已就绪'));
  }else{
    const port=Number(process.env.PORT||8766);
    createDuelServer().listen(port,'127.0.0.1',()=>console.log('好友对战 http://127.0.0.1:'+port+'/index.html?duel=1'));
  }
}
