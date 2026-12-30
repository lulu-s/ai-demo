'use strict';
const assert=require('node:assert/strict');
const {createDuelServer}=require('./duel-server.cjs');
const {once}=require('node:events');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const puzzle=new Function(html.slice(html.indexOf('const families='),html.indexOf('const key='))+';return puzzle')();
const server=createDuelServer({countdown:50});
const passwords=Array.from({length:10000},(_,i)=>String(i).padStart(4,'0')).filter(s=>new Set(s).size===4);
function solve(clues){
 const solutions=passwords.filter(s=>clues.every(c=>[...c.guess].filter(d=>s.includes(d)).length===c.hits&&[...c.guess].filter((d,i)=>s[i]===d).length===c.exact));
 assert.equal(solutions.length,1);return solutions[0]
}
async function run(){
 if(server){server.listen(0,'127.0.0.1');await once(server,'listening')}
 const root='http://127.0.0.1:'+server.address().port;
 async function request(body,status=200){
  const resp=await fetch(root+'/duel',{method:'POST',signal:AbortSignal.timeout(18000),headers:{Origin:new URL(root).origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await resp.json();assert.equal(resp.status,status,body.action+' '+(data.error||''));
  if(data.phase==='break'||data.phase==='over'){
   assert(!data.clues);
   assert.equal(data.results.length,data.mode==='race'?3:data.round);
   for(const row of data.results){
    assert.deepEqual(Object.keys(row).sort(),data.mode==='race'?['answer','digits','family']:['answer','digits','family','winnerSeat']);
    assert.match(row.answer,/^\d{4}$/);
    assert.equal([...row.digits].sort().join(''),'0123456789');
    const board=puzzle(row.family,row.digits);
    assert.equal(board.answer,row.answer);assert.equal(board.proof.length,2);
   }
  }else{
   assert(!('results' in data));
   assert(!/"(answer|family|digits)":/.test(JSON.stringify(data)));
  }
  return data
 }
 function checkBoards(data,expected){
  const actual=data.results.map(({family,digits,...row})=>({...row,clues:puzzle(family,digits).clues}));
  assert.deepEqual(actual,expected)
 }
 assert.equal((await fetch(root+'/duel-server.cjs')).status,404);
 assert((await (await fetch(root+'/')).text()).includes('data-referee>'));
 async function room(mode){
  const a=await request({action:'create',mode}),b=await request({action:'join',room:a.room});
  assert(a.token!==b.token);assert(!b.clues&&!a.clues);
  await request({action:'join',room:a.room},409);
  await request({action:'poll',room:a.room,token:'fake'},403);
  return [client(a),client(b)]
 }
 function client(user){
   const s={room:user.room,token:user.token};
   let prev=user;
   return async(action='poll',more={},status=200)=>{
    const next=await request({...s,action,phase:prev.phase,turn:prev.turn,...more},status);
    if(status===200&&next.version>=prev.version)prev=next;
    assert(!('token' in next||'answer' in next||'guess' in next||'entry' in next||'players' in next));
    return next
   }
  }
 async function start(a,b){
  await a();await b();await a('ready');
  const timer=await b('ready');assert.equal(timer.phase,'countdown');assert(!timer.clues);
  const first=await a('poll',{version:timer.version}),second=await b();
  assert.deepEqual(first.clues,second.clues);assert.equal(first.phase,'play');
  return first
 }
 const lead=await request({action:'create',mode:'best',difficulty:'hard',capacity:3});
 const host=client(lead),guest=client(await request({action:'join',room:lead.room}));
 try{
  const before=await guest('ready');
  await guest('changeMode',{mode:'race'},403);
  await host('changeMode',{mode:'other'},400);
  const noop=await host('changeMode',{mode:'best'});
  assert.equal(noop.version,before.version);assert(noop.otherReady);
  const pending=guest('poll',{version:before.version});
  const next=await host('changeMode',{mode:'knockout'});
  const updated=await pending;
  for(const view of [next,updated]){
   assert.equal(view.room,lead.room);assert.equal(view.mode,'knockout');
   assert.equal(view.difficulty,'hard');assert.equal(view.capacity,3);
   assert.equal(view.phase,'lobby');assert(!view.clues);assert.notEqual(view.turn,before.turn);
   assert.deepEqual(view.seats.map(p=>p.seat),[1,2]);assert(view.seats.every(p=>!p.ready));
  }
  assert.equal(updated.seat,2);
  await host('changeMode',{mode:'race',turn:before.turn},409);
  assert(!(await guest('ready',{turn:before.turn})).ready);
  const third=await request({action:'join',room:lead.room});assert.equal(third.mode,'knockout');
  await host('ready');await guest('ready');
  const timer=await client(third)('ready');assert.equal(timer.phase,'countdown');
  await host('changeMode',{phase:'countdown',mode:'race'},409);
  const play=await host('poll',{version:timer.version});assert.equal(play.phase,'play');
  await host('changeMode',{mode:'race'},409);
  const win=await host('submit',{guess:solve(play.clues)});assert.equal(win.phase,'over');
  await guest();assert((await guest('ready')).ready);
  const again=await host('changeMode',{mode:'race'});
  assert.equal(again.phase,'lobby');assert.equal(again.winnerSeat,null);assert.equal(again.elapsed,0);
  assert(again.joined&&again.seats.every(p=>!p.ready&&!p.score&&p.mask==='0000'));
  const back=await host('changeMode',{mode:'best'});
  assert.equal(back.mode,'best');assert.notEqual(back.turn,again.turn);
  assert.equal((await guest()).mode,'best');
 }finally{await host('leave')}
 console.log('OK: host-only mode changes, seat retention, ready reset, stale requests and phase locks');
 const [challenger,opponent]=await room('race');
 try{
  const race=await start(challenger,opponent),answer=solve(race.clues);
  await challenger('submit',{guess:'1111'},400);
  assert.equal((await challenger()).retryMs,0);
  const wrong=await challenger('submit',{guess:answer==='1234'?'4321':'1234'});
  assert(wrong.wrong&&wrong.retryMs>0&&wrong.retryMs<=5000);
  assert.deepEqual(wrong.clues,race.clues);
  assert.equal((await opponent()).retryMs,0);
  assert.equal((await challenger('mask',{mask:'1010',seq:1})).phase,'play');
  assert.equal((await opponent()).mask,'1010');
  await new Promise(resolve=>setTimeout(resolve,750));
  const blocked=await challenger('submit',{guess:answer});
  assert(!blocked.wrong&&blocked.retryMs>0&&blocked.retryMs<wrong.retryMs);
  assert.equal(blocked.me,0);assert.equal(blocked.turn,race.turn);
  assert((await challenger()).retryMs>0);
  assert.equal((await opponent('submit',{guess:answer})).me,1);
  await new Promise(resolve=>setTimeout(resolve,blocked.retryMs+25));
  const next=await challenger('submit',{guess:answer});
  assert.equal(next.me,1);assert.equal(next.retryMs,0);assert.notEqual(next.turn,race.turn);
 }finally{await challenger('leave')}
 console.log('OK: 5-second per-player retry delay, masks, reconnect, independent rival and expiry');
 const [a,b]=await room('knockout');
 const q=await start(a,b);
 const peer=b('poll',{version:q.version});
 await a('mask',{mask:'1001',seq:2});assert.equal((await peer).mask,'1001');
 await a('mask',{mask:'1000',seq:1});assert.equal((await b()).mask,'1001');
 await a('mask',{mask:'1234',seq:3},400);
 const guess=solve(q.clues);
 const attempt=await b('submit',{guess:guess==='0123'?'1234':'0123'});assert(attempt.wrong);
 assert.equal((await a()).phase,'play');
 const result=await a('submit',{guess});assert.equal(result.winner,'me');assert.equal(result.phase,'over');
 const late=await b('submit',{guess,phase:'play'});assert.equal(late.winner,'them');assert.equal(late.me,0);
 checkBoards(result,[{answer:guess,winnerSeat:1,clues:q.clues}]);
 assert.deepEqual(late.results,result.results);
 const replay=await start(a,b);assert.equal(replay.match,2);
 const both=await Promise.all([a('submit',{guess:solve(replay.clues)}),b('submit',{guess:solve(replay.clues)})]);
 assert.deepEqual(both.map(x=>x.winner).sort(),['me','them']);
 for(const view of both)checkBoards(view,[{answer:solve(replay.clues),winnerSeat:view.winnerSeat,clues:replay.clues}]);
 const waiting=a('poll',{version:both[0].version});await new Promise(r=>setTimeout(r,10));await b('leave');assert.equal((await waiting).phase,'closed');
 console.log('OK: private occupancy, stale inputs, wrong guesses, late and simultaneous answers, rematch and exit');
 const [c,d]=await room('best');
 const history=[];
 for(const [i,winner] of [c,d,c].entries()){
  const r=await start(c,d);assert.equal(r.round,i+1);
  const win=await winner('submit',{guess:solve(r.clues)});
  history.push({answer:solve(r.clues),winnerSeat:winner===c?1:2,clues:r.clues});
  checkBoards(win,history);
  checkBoards(await (winner===c?d:c)(),history);
  assert.equal(win.phase,i===2?'over':'break');assert.equal(win.me,i===2?2:1);
  if(i===0)await c('changeMode',{mode:'race'},409);
  if(i===2)assert.equal(win.them,1);
 }
 await c('leave');
 console.log('OK: best of three, 2–1');
 const [e,f]=await room('race');
 const one=await start(e,f);
 const two=await e('submit',{guess:solve(one.clues)});assert.equal(two.question,2);
 assert.equal((await f()).question,1);
 const stale=await e('submit',{turn:one.turn,guess:solve(one.clues)});assert.equal(stale.me,1);
 const second=await f('submit',{guess:solve(one.clues)});assert.deepEqual(two.clues,second.clues);
 const three=await e('submit',{guess:solve(two.clues)});assert.equal(three.question,3);
 const finish=await e('submit',{guess:solve(three.clues)});assert.equal(finish.winner,'me');assert.equal(finish.me,3);
 const locked=await f('submit',{guess:solve(second.clues)});assert.equal(locked.phase,'over');assert.equal(locked.me,1);
 checkBoards(finish,[one,two,three].map(q=>({answer:solve(q.clues),clues:q.clues})));
 assert.deepEqual(locked.results,finish.results);
 const reset=await e('changeMode',{mode:'best'});
 assert.equal(reset.question,1);assert.equal(reset.me+reset.them,0);
 const fresh=await start(e,f);assert.equal(fresh.mode,'best');assert.equal(fresh.round,1);
 const old=await f('submit',{turn:second.turn,guess:solve(second.clues)});
 assert.equal(old.phase,'play');assert.equal(old.me,0);
 const switched=await f('submit',{guess:solve(fresh.clues)});
 checkBoards(switched,[{answer:solve(fresh.clues),winnerSeat:2,clues:fresh.clues}]);
 await e('leave');
 console.log('OK: same three puzzles, independent advancement, first to finish locks both clients');
 await request({action:'create',mode:'best',capacity:5},400);
 await request({action:'create',mode:'best',difficulty:'invalid'},400);
 for(const [mode,difficulty,capacity] of [['knockout','normal',3],['race','easy',3],['best','hard',4]]){
  const host=await request({action:'create',mode,capacity,difficulty});
  const join=()=>request({action:'join',room:host.room});
  const group=[client(host)];
  try{
   const temp=await join();await client(temp)('leave');
   assert.equal((await group[0]('ready')).phase,'lobby');
   for(let i=1;i<capacity;i++){
    const guest=await join();
    assert.equal(guest.seat,i+1);assert.equal(guest.capacity,capacity);
    assert.equal(guest.difficulty,difficulty);assert.equal(guest.joined,i===capacity-1);
    group.push(client(guest));
   }
   await request({action:'join',room:host.room},409);
   const turns=mode==='best'?[0,1,2,3,1]:[2];
   const expected=[];
   for(const [round,w] of turns.entries()){
    let state;
    for(const see of group){
     const current=await see();assert(!current.clues);
     state=await see('ready');
    }
    assert.equal(state.phase,'countdown');assert(!state.clues);
    const q=await group[0]('poll',{version:state.version});
    assert.equal(q.phase,'play');assert.equal(q.round,round+1);
    for(const member of group.slice(1))assert.deepEqual((await member()).clues,q.clues);
    await group[1]('mask',{mask:'0110',seq:1});
    const view=await group[2]();assert.equal(view.seats[1].mask,'0110');
    for(const seat of view.seats)assert.deepEqual(Object.keys(seat).sort(),['mask','ready','score','seat']);
    let result=q;
    for(let i=0;i<(mode==='race'?3:1);i++){
     const answer=solve(result.clues);
     const board={answer,clues:result.clues};
     if(mode!=='race')board.winnerSeat=w+1;
     expected.push(board);
     result=await group[w]('submit',{guess:answer});
     if(mode==='race'&&i<2)assert.equal((await group[0]()).question,1);
    }
    assert.equal(result.phase,round===turns.length-1?'over':'break');
    assert.equal(result.winnerSeat,w+1);
    checkBoards(result,expected);
    const lag=await group[(w+1)%capacity]('submit',{turn:q.turn,phase:'play',guess:solve(q.clues)});
    assert.equal(lag.winnerSeat,w+1);assert.equal(lag.phase,result.phase);
    checkBoards(lag,expected);
   }
   console.log('OK:',mode,difficulty,capacity,'seats, lobby replacement, privacy, locking, winner and settled answers');
  }finally{await group[0]('leave')}
 }
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{server?.close();server?.closeAllConnections?.()});
