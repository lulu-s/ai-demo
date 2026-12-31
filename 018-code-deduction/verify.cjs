// Run with Node.js to check the offline page without installing packages.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
// node verify.cjs checks the classic page; node verify.cjs moon.html checks the skin.
const file = process.argv[2] || 'index.html';
const html = fs.readFileSync(path.join(__dirname, file), 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
new Function(js);
// Old phones reject the whole script on one unknown token. Keep newer syntax and unguarded APIs out.
for(const [name,pattern] of [['?.',/\?\.(?!\d)/],['??',/\?\?/],['||= &&=',/(\|\||&&)=/],['catch without binding',/catch\s*\{/],
  ['.at()',/\w\.at\(/],['replaceAll',/\.replaceAll\(/],['Object.hasOwn',/Object\.hasOwn\(/],['structuredClone',/structuredClone\(/],
  ['private field',/this\.#/],['lookbehind',/\(\?<[=!]/],['color-mix in script',/color-mix/]])assert(!pattern.test(js),'too new for old phones: '+name);
assert(html.includes('<script id="compat">') && html.indexOf('id="compat"')<html.indexOf('<script>'),'compat layer must load first');
assert(js.includes('window.gameReady=true'),'startup flag');
console.log('OK: old-phone syntax guard and compatibility layer order.');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(ids.length, new Set(ids).size, 'duplicate id');
const { generate, puzzle } = new Function(
  js.slice(js.indexOf('const families'), js.indexOf('const key=')) + ';return {generate,puzzle}'
)();
const all = Array.from({length:10000}, (_,i)=>String(i).padStart(4,'0'))
  .filter(code=>new Set(code).size===4);
function check({answer,clues}) {
  assert.equal(clues.length,4);
  assert(clues.every(c=>c.exact===0 || c.hits===c.exact));
  const possibles=all.filter(code=>clues.every(({guess,hits,exact})=>
    [...guess].filter(d=>code.includes(d)).length===hits &&
    [...guess].filter((d,i)=>code[i]===d).length===exact));
  assert.deepEqual(possibles, [answer]);
}
for(let i=0;i<10;i++)check(puzzle(i,'0123456789'));
const initial={original:true,seed:3417};
assert.equal(generate(initial,1).answer,'0185');
const numbers=[1,2,4,5,9,10,11,15,19,20,21,99,100,480,481,750,999,1000,9999,10000,123456,1000000,9999999,100000000,999999999];
for(let seed=0;seed<10;seed++){
  const route={seed,original:seed===0};
  for(const n of numbers){
    const question=generate(route,n);
    assert.deepEqual(generate({...route},n),question);
    check(question);
  }
}
console.log('OK: 10 base puzzles and 250 route samples, 5040 candidates per puzzle, all unique.');

const {rating,settle,buy,upgrade,fresh,retryItem,restartRoute,advance,canOpen}=new Function(
  js.slice(js.indexOf('const alphabet='),js.indexOf('const key='))+
  js.slice(js.indexOf('const economy='),js.indexOf('function restore()'))+
  ';return {rating,settle,buy,upgrade,fresh,retryItem,restartRoute,advance,canOpen}'
)();
for(const [seconds,stars] of [[0,3],[90,3],[91,2],[180,2],[181,1],[9000,1]]){
  assert.equal(rating(seconds,false),stars);
  assert.equal(rating(seconds,true),1);
  const data=upgrade(fresh()),item={elapsed:seconds*1000};
  data.entries[1]=item;
  assert.equal(data.points,60);
  settle(data,item);settle(data,item);
  assert.equal(data.points,60+10*stars);
  assert.equal(data.count,1);
  assert.equal(data.stars,stars);
  assert.equal(buy(data,item,1),false);
}
const data=upgrade(fresh()),item={elapsed:1000};
data.entries[1]=item;
assert.equal(buy(data,item,2),false);
for(const [step,balance] of [[1,55],[2,45],[3,30]]){
  assert.equal(buy(data,item,step),true);
  assert.equal(buy(data,item,step),false);
  assert.equal(data.points,balance);
  assert.equal(upgrade(JSON.parse(JSON.stringify(data))).entries[1].unlocked,step);
}
settle(data,item);settle(data,item);
assert.equal(data.points,40);
assert.equal(data.stars,1);
const old=upgrade({entries:{1:{done:true},2:{done:false}}});
assert.equal(upgrade(old).points,70);
assert.equal(old.stars,1);
assert.equal(buy({points:4},{},1),false);
for(let i=0;i<10;i++){
  const q=puzzle(i,'0123456789');
  assert.equal(q.hints.length,3);
  assert(!q.hints.some(h=>h.includes(q.answer)));
}
const ribbon=new Function(js.slice(js.indexOf('function rng('),js.indexOf('function shuffle('))+
 js.slice(js.indexOf('const H=430;'),js.indexOf('let block='))+';return ribbon')();
for(const k of [0,1,2,3,4,5,6,40,127,3604,80000]){
 const r=ribbon(k),next=ribbon(k+1);
 assert.equal(r.cuts.length,141);
 assert(Math.abs(r.cuts[140].x-next.cuts[0].x)<.001);
 for(let j=0;j<10;j++)assert(!/NaN|Infinity/.test(r.slice(j,j+1)));
}
console.log('OK: timer thresholds, rewards, staged hints, repeat purchases, migration, continuous track.');

for(const [mode,three,two] of [['easy',150,300],['normal',90,180],['hard',60,120]]){
  assert.equal(rating(three,false,mode),3);
  assert.equal(rating(three+1,false,mode),2);
  assert.equal(rating(two,false,mode),2);
  assert.equal(rating(two+1,false,mode),1);
  assert.equal(rating(1,true,mode),1);
  for(let i=1;i<=25;i++){
    const route={mode,seed:9201,entries:{}};
    const q=generate(route,i);
    check(q);
    route.entries[i]={mode};
    route.mode=mode==='normal'?'hard':'normal';
    assert.deepEqual(generate(route,i),q);
    const l={elapsed:three*1000,mode};
    const r=upgrade(fresh());settle(r,l);
    assert.equal(l.stars,3);assert.equal(r.points,90);
  }
}
assert.deepEqual(generate(upgrade({...initial,entries:{1:{done:true}},mode:'hard'}),1),generate(initial,1));
assert.equal(puzzle(1,'8697102534').answer,'8697');
const preview=fs.readFileSync(path.join(__dirname,'previz.html'),'utf8');
new Function(preview.split('<script>')[1].split('</script>')[0]);
for (const name of ['previz.css','ticket.svg','leaves.svg']) assert(fs.statSync(path.join(__dirname,name)).size>0);
console.log('OK: 75 difficulty samples, saved difficulty, thresholds, preview resources and example.');

const draft={mode:'hard',unlocked:3,entry:['1','','',''],marks:['2'],elapsed:34567,done:false};
const retry=retryItem(draft);
assert.equal(retry.elapsed,0);
assert.deepEqual(retry.entry,['','','','']);
assert.deepEqual(retry.marks,[]);
assert.equal(retry.unlocked,3);
assert.equal(retry.mode,'hard');
const run=upgrade({...fresh(),mode:'hard',sound:false,entries:{5:retry},active:5});
settle(run,retry);
assert.equal(retry.stars,1);
const previous=JSON.stringify(run);
const practice=retryItem(retry);
assert(practice.practice);
settle(run,practice);
assert.equal(JSON.stringify(run),previous);
const reset=restartRoute(run);
assert.equal(reset.active,1);
assert.equal(reset.mode,run.mode);
assert.equal(reset.seed,run.seed);
assert.equal(reset.sound,false);
assert.equal(reset.points,60);
assert.equal(reset.count+reset.stars,0);
assert.deepEqual(reset.entries,{});
assert.equal(JSON.stringify(run),previous);
console.log('OK: retry, practice scoring and route restart.');

const oldFree=upgrade({active:9,points:80,entries:{
  1:{done:true,stars:1},2:{done:false,marks:['4']},3:{done:true,stars:2},8:{done:true,stars:3}
}});
assert.equal(oldFree.active,2);
assert.equal(oldFree.stars,6);
assert.equal(oldFree.points,80);
assert(canOpen(oldFree,1)&&canOpen(oldFree,2));
for(const n of [-1,0,1.2,NaN,3,8,9,50000])assert(!canOpen(oldFree,n));
oldFree.entries[2].done=true;advance(oldFree,oldFree.active);
assert.equal(oldFree.active,4);
assert(canOpen(oldFree,3)&&canOpen(oldFree,4)&&!canOpen(oldFree,5));
assert.equal(upgrade({active:15,entries:{15:{done:false}}}).active,1);
const {themeFor,themePosition}=new Function('const scenic={length:6};'+
 js.slice(js.indexOf('const levelsPerTheme='),js.indexOf('const art='))+
 ';return {themeFor,themePosition}')();
for(let n=1;n<=360;n++){
  assert.equal(themeFor(n),Math.floor((n-1)/30)%6);
  assert.equal(themeFor(n),Math.floor(themePosition((n-1)/10))%6);
}
console.log('OK: sequential access, old save gaps and 30-level landscapes across three cycles.');

// Check the synth without browser audio hardware.
const makeSound = new Function(js.slice(js.indexOf('function makeSound('), js.indexOf('const samples=new Map();'))+';return makeSound')();
for (const sampleRate of [44100,48000]) {
  for (const name of ['wood','felt','pencil','bell','coin']) {
    const samples=makeSound(name,sampleRate);
    assert(samples.every(v=>Number.isFinite(v)&&Math.abs(v)<.22));
    assert(samples.some(v=>Math.abs(v)>.005));
    assert(Math.abs(samples[0])<.001 && Math.abs(samples.at(-1))<.001);
  }
}
console.log('OK: five audio samples at 44.1 and 48 kHz, finite, non-silent, no clipping.');

// Scores are data, so check every bar without playing them.
const tunes = new Function(js.slice(js.indexOf('function rng('),js.indexOf('function shuffle('))+
  js.slice(js.indexOf('const toneRate='),js.indexOf('const tones=new Map()'))+';return {makeTone,toneBase,songs,composeStep,pitchOf}')();
for(const kind of Object.keys(tunes.toneBase)){
  const data=tunes.makeTone(kind);
  assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<1),kind);
  assert(data.some(v=>Math.abs(v)>.05)&&Math.abs(data[0])<.01&&Math.abs(data[data.length-1])<.02,kind);
}
assert.equal(tunes.songs.length,6);
for(const song of tunes.songs){
  assert(song.bars.length===16&&song.chords.length===16&&song.left.length===song.steps&&song.bars.every(b=>b.length===song.steps),song.name);
  const allowed=new Set(song.scale.map(n=>(song.root+n)%12));
  for(const scene of ['map','question','duel'])for(let i=0;i<song.steps*16*4;i++)for(const e of tunes.composeStep(song,i,scene,3)){
    assert(e.volume>0&&e.volume<.3&&e.delay>=0&&e.hold>=0&&(e.tone==='piano'||e.tone in tunes.toneBase));
    if(e.tone==='piano'||tunes.toneBase[e.tone])assert(allowed.has(e.midi%12)&&e.midi>=30&&e.midi<=100,song.name+' '+e.tone+' '+e.midi);
  }
}
console.log('OK: six scores, bar lengths, keys, ranges and synthesised instruments.');

// Progress is a self-contained snapshot, including old nonconsecutive routes.
const {encodeProgress,decodeProgress,transferableURL,checksum}=new Function(
 js.slice(js.indexOf('const families'),js.indexOf('const key='))+
 js.slice(js.indexOf('const economy='),js.indexOf('function restore()'))+
 ';return {encodeProgress,decodeProgress,transferableURL,checksum}')();
const portable=upgrade({...fresh(true),sound:false,seed:4294967295,mode:'easy',points:85,
 first:[{id:'0',map:'0123456789'},{id:'1',map:'8697102534'}],
 entries:{
  1:{mode:'normal',done:true,stars:3,elapsed:40020.98,unlocked:1,entry:[...'0185'],marks:[]},
  2:{...draft,mode:'normal'},8:{mode:'easy',done:true,stars:1,entry:[],marks:[]},
  36:{mode:'hard',done:true,stars:2,elapsed:90000,marks:[]},
  42:{...draft,marks:[...'1524783690'],entry:['','0','4','']}}});
const code=encodeProgress(portable);
const received=decodeProgress('https://example.org/game/index.html#save='+code);
assert.equal(received.active,2);
assert.equal(received.points,85);
assert.equal(received.stars,6);
assert.equal(received.sound,false);
assert.equal(received.mode,'easy');
assert.equal(received.entries[1].elapsed,40020);
assert.deepEqual(received.entries[1].entry,[...'0185']);
assert.deepEqual(received.entries[2],portable.entries[2]);
assert.deepEqual(received.entries[42],portable.entries[42]);
assert.equal(generate(received,2).answer,'8697');
for(const n of [1,2,8,36,42,100])assert.deepEqual(generate(received,n),generate(portable,n));
assert.equal(encodeProgress(received),code);
const empty=upgrade(fresh());
assert.deepEqual(decodeProgress(encodeProgress(empty)),empty);
const many=upgrade(fresh());
for(let n=1;n<=500;n++){
 const item={mode:'easy',elapsed:n*1010,marks:[],entry:[...generate({...many,mode:'easy'},n).answer]};
 many.entries[n]=item;settle(many,item)
}
advance(many);
assert.equal(decodeProgress(encodeProgress(many)).active,501);
for(const bad of ['',code.slice(0,-1),code+'-',code.replace('MP1','MP2'),'#save=bad','<svg>'])assert.throws(()=>decodeProgress(bad));
for(const bad of ['MP1-0-110-1o-x-000_1111','MP1-0-110-1o-x-000_xxxx55','MP1-0-119-1o-x','MP1-0-110-1o-x-g0_010','MP1-0-110-1o-00000000000','MP1-0-110-1o-x-<script>','MP1-0-110-zzzz-x']){
 assert.throws(()=>decodeProgress(bad+'-'+checksum(bad)))
}
for(const url of ['file:///demo/index.html','http://localhost:8765','http://127.0.0.1:8765','http://[::1]/','javascript:alert(1)','https://user:pass@example.org/'])assert.equal(transferableURL(url),'');
assert.equal(transferableURL('https://example.org/game/?mobile=1&token=secret#old'),'https://example.org/game/');
assert.equal(transferableURL('http://192.168.50.1:8765/index.html'),'http://192.168.50.1:8765/index.html');
console.log('OK: cross-device links, codes, old routes, drafts, 500 levels, bad inputs and private URLs.');

// Synthetic games only. Local history must not retain room credentials or input marks.
{
 const store=new Map();
 const disk={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 const {saveMatch,readMatches,matchKey,historySource,validMatch,getPlayer,profileKey}=new Function('localStorage',
  js.slice(js.indexOf('const families'),js.indexOf('const key='))+
  js.slice(js.indexOf('const matchKey='),js.indexOf('function editPlayer('))+
  ';return {saveMatch,readMatches,matchKey,historySource,validMatch,getPlayer,profileKey}')(disk);
 const match={token:'private',data:{phase:'break',mode:'best',difficulty:'hard',capacity:4,seat:2,winnerSeat:1,
   seats:[1,1,1,1].map((score,i)=>({seat:i+1,score,mask:'0000'})),
   results:[1,2,3,4,1].map((winnerSeat,i)=>({family:i,digits:'0123456789',winnerSeat}))},
   drafts:[{entry:['0','3','',''],marks:['3']}]};
 saveMatch(match);assert.equal(store.size,0);
 match.data.seats[0].score=2;match.data.phase='over';
 saveMatch(match);saveMatch(match);
 assert.equal(readMatches().length,1);
 assert.doesNotMatch(store.get(matchKey),/private|token|room|mask|marks|answer/);
 match.data.seat=1;saveMatch(match);match.data.seat=2;saveMatch(match);
 const [first]=readMatches(),review=historySource(first);
 assert.equal(first.seat,1);assert.equal(review.data.me,2);
 assert.equal(review.history,true);assert.equal(review.data.winnerSeat,1);
 assert.deepEqual(review.data.scores,[2,1,1,1]);
 assert.equal(review.data.results.length,5);assert.equal(review.data.results[0].answer,'0185');
 assert.deepEqual(review.drafts[0].entry,['0','3','','']);
 assert.equal(review.drafts[4],null);
 for(const change of [{mode:'constructor'},{difficulty:'<svg>'},{capacity:7},{scores:[1,2,'x',0]},
   {rows:[null,null]},{rows:[first.rows[0],{...first.rows[1],digits:'1111111111'}]},
   {rows:[first.rows[0],{...first.rows[1],entry:['<b>','','','']}]}]){
   assert(!validMatch({...first,...change}));
 }
 store.set(profileKey,JSON.stringify({name:'  小路  ',badge:'<svg>'}));
 assert.deepEqual(getPlayer(),{name:'小路',badge:'player-bunny'});
 Object.assign(match.data,{mode:'race',results:match.data.results.slice(0,3),seats:[3,1,0,0].map((score,i)=>({seat:i+1,score}))});
 saveMatch(match);assert.equal(historySource(readMatches()[0]).drafts[2],null);
 assert.equal(readMatches().length,2);
 match.data.mode='knockout';match.data.results.length=1;
 for(let i=0;i<55;i++){
  const digits=[...'0123456789'];
  for(let j=0,n=i;j<9;j++){const k=j+n%(10-j);[digits[j],digits[k]]=[digits[k],digits[j]];n=Math.floor(n/(10-j))}
  match.data.results[0].digits=digits.join('');saveMatch(match);
 }
 assert.equal(readMatches().length,50);
 assert.equal(readMatches()[0].rows[0].digits,match.data.results[0].digits);
 assert(readMatches().every(m=>m.mode==='knockout'));
 console.log('OK: local profiles, private completed matches, duplicates, 5 rounds, race, partial drafts, invalid records and 50-match cap.');
}
{
 const {scoreOrder,recordScore,reviewScore}=new Function(
  js.slice(js.indexOf('function scoreOrder('),js.indexOf('function previewReview('))+
  ';return {scoreOrder,recordScore,reviewScore}')();
 const text=(data,index=0)=>reviewScore(data,index).replace(/<[^>]+>/g,'');
 const race={seat:2,winnerSeat:2,mode:'race',capacity:2,scores:[2,3],me:3};
 assert.equal(recordScore(race),'我 3 ∶ 2 对手');
 assert.match(text(race),/本场胜利我 3∶2 对手本题已解开/);
 assert.match(text({...race,seat:1,me:2},2),/本场落败.*本题未解开.*2 号率先完成三题/);
 assert.match(text({...race,seat:1,me:1,scores:[1,3]},2),/还没做到这题/);
 const single={mode:'knockout',capacity:2,seat:1,winnerSeat:2,scores:[0,1],results:[{winnerSeat:2}]};
 assert.equal(recordScore(single),'我 0 ∶ 1 对手');
 assert.match(text(single),/本场落败.*2 号率先答对/);
 const best={mode:'best',capacity:4,seat:3,winnerSeat:3,scores:[1,0,2,1],
  results:[4,3,1,3].map(winnerSeat=>({winnerSeat}))};
 assert.deepEqual(scoreOrder(best).map(p=>p.seat),[3,1,2,4]);
 assert.match(text(best),/本场胜利.*本局落败.*4 号率先答对/);
 assert.match(text(best,1),/本局胜利.*你率先答对/);
 console.log('OK: history scores from either seat, race progress, knockout loss and independent match/round outcomes.');
}
{
 const {medals,mapStars}=new Function(js.slice(js.indexOf('const medals='),js.indexOf('function createChunk('))+';return {medals,mapStars}')();
 assert.equal(new Set(medals.slice(1).map(m=>m.face)).size,3);
 for(let i=1;i<=3;i++){
  const markup=mapStars(7,i);
  assert.equal(markup.match(/class="map-star"/g).length,i);
  if(file==='index.html')assert.equal(markup.match(/class="star-flash"/g).length,i);
  assert.doesNotMatch(markup,/NaN|undefined/);
 }
 console.log('OK: distinct map medals, star counts and glints.');
}
{
 let now=1000,settled=0;
 const item={entry:['1','2','3',''],done:false,mode:'normal'};
 const {submit,retryDelay}=new Function('level','Date','settle',`
  const task={answer:'0185',clues:[]},duel=null,state={},draw=()=>{},error=()=>{},stopClock=()=>{},advance=()=>{},celebrateSoon=()=>{},buddyMiss=()=>{},solving=0,current=1;
  let pos=0;
  ${js.slice(js.indexOf('function retryDelay()'),js.indexOf('function updateSubmit()'))}
  ${js.slice(js.indexOf('function submit()'),js.indexOf('// The game has already saved'))}
  return {submit,retryDelay}
 `)(item,{now:()=>now},()=>settled++);
 submit();assert.equal(retryDelay(),0);
 item.entry[3]='4';submit();assert.equal(retryDelay(),5000);
 assert.equal(retryItem(item).retryAt,item.retryAt);
 item.entry=[...'0185'];now+=4999;submit();
 assert.equal(settled,0);assert.equal(retryDelay(),1);
 now++;submit();assert.equal(settled,1);
 console.log('OK: incomplete entries, wrong answers, edits, restart and exact 5-second submit boundary.');
}
if(fs.existsSync(path.join(__dirname,'moon.html'))){
 // The skin is generated from index.html. Rules, puzzles, saves and duels must stay identical.
 const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').split('<script>')[1];
 const [classic,skin]=['index.html','moon.html'].map(read);
 for(const [from,to] of [['const families','const key='],['const key=','const viewport='],['function encodeProgress(','function transferableURL('],['function submit()','// The game has already saved']]){
  const cut=text=>{const i=text.indexOf(from),j=text.indexOf(to,i);assert(i>=0&&j>i,from);return text.slice(i,j)};
  assert.equal(cut(skin),cut(classic),'moon.html is out of date, run: python3 art-source/apply.py ('+from+')')
 }
 console.log('OK: moonlit skin shares the same puzzles, saves and scoring.');
}
