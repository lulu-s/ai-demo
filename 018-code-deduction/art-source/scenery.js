/* 六张画各占一段路，上下两端化开，和邻段的天色相接。 */
const cores=navigator.hardwareConcurrency||2;
const paintJobs=[];let paintBusy=0;
function paintLoop(){
 paintBusy=0;
 const job=paintJobs[0];if(!job)return;
 const start=performance.now(),limit=job.first?22:8;let step;
 do step=job.maker.next();while(!step.done&&performance.now()-start<limit);
 if(step.done){paintJobs.shift();job.done()}
 if(paintJobs.length)paintBusy=setTimeout(paintLoop,job.first?0:18)
}
function queuePaint(job){paintJobs.push(job);paintJobs.sort((a,b)=>(b.first?1:0)-(a.first?1:0));if(!paintBusy)paintBusy=setTimeout(paintLoop,0)}
const regions=scenic.map(([id,,,count],i)=>{
 const region=document.createElement('div'),r=rng(53+i);
 region.className='region '+id;region.paintKey='';
 region.innerHTML=Array.from({length:count},()=>{
  const size=(i===3?2:i===0?2:4)+r()*(i===3?4:i===0?3:7);
  return '<i class="fleck" style="left:'+r()*100+'%;--w:'+size+'px;--d:'+((i===5?1:9)+r()*(i===5?3:10))+'s;--t:-'+(r()*17)+'s;'+(i===5?'top:'+r()*60+'%':'')+'"></i>'
 }).join('')+(i===5?'<i class="comet"></i>':'');
 $('.world').append(region);return region
});
function paintRegion(i,w,h,first){
 const region=regions[i],key=w+'x'+h;if(region.paintKey===key)return;
 region.paintKey=key;
 for(let j=paintJobs.length-1;j>=0;j--)if(paintJobs[j].region===i)paintJobs.splice(j,1);
 const zoom=Math.min(window.devicePixelRatio||1,1.6,Math.sqrt((cores<4?900000:1600000)/(w*h)));
 const sheet=document.createElement('canvas');sheet.width=Math.round(w*zoom);sheet.height=Math.round(h*zoom);
 const g=sheet.getContext('2d');if(!g)return;
 queuePaint({region:i,first,maker:paintScene(scenic[i][0],g,sheet.width,sheet.height),done(){
  g.globalAlpha=1;g.globalCompositeOperation='destination-in';
  const soft=g.createLinearGradient(0,0,0,sheet.height);
  soft.addColorStop(0,'rgba(0,0,0,0)');soft.addColorStop(.2,'#000');soft.addColorStop(.84,'#000');soft.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=soft;g.fillRect(0,0,sheet.width,sheet.height);
  const old=region.querySelector('canvas');sheet.className='fresh';region.insertBefore(sheet,region.firstChild);if(old)old.remove();
  if(i===deskTheme)dressView(i)
 }})
}
// Paint one continuous sky. Each painting travels slowly through it.
const world=$('.world');
world.style.backgroundImage='linear-gradient(to top,'+scenic.flatMap(([,top,low],i)=>[low+' '+(100*i/6)+'%',top+' '+(100*(i+.7)/6)+'%']).join(',')+','+scenic[0][2]+' 100%)';
let lastBand=0;
function paintScenery(origin){
 const h=viewport.clientHeight,w=viewport.clientWidth,band=Math.max(block*.88,h*.98),tall=Math.ceil(band*1.25);
 const progress=themePosition(Math.max(0,origin+floor/block));
 if(lastBand!==band){lastBand=band;world.style.backgroundSize='100% '+(band*6)+'px';for(const region of regions)region.style.height=tall+'px'}
 // 画面比题号慢半拍，走在哪段路上，眼前就是哪段风景。
 const y=(progress<.7?progress*.5:progress-.35)%6,theme=Math.floor(progress+.4)%6;
 scrollTheme=theme;
 world.style.backgroundPosition='center calc(100% + '+(y*band)+'px)';
 for(let i=0;i<regions.length;i++){
  const layer=regions[i],dy=((y-i+9)%6-3)*band;
  layer.hidden=dy>h||dy<-tall;
  if(!layer.hidden){layer.style.transform='translate3d(0,'+dy+'px,0)';if(w&&h)paintRegion(i,w,tall,true)}
  else if(w&&h&&dy<0&&dy>-tall-band)paintRegion(i,w,tall,false)
 }
 const k=Math.floor(y+.55)%6,night=document.body.dataset.hour==='night';
 let fog=skyTones[k];if(night)fog=mix2(fog,[10,10,52],.4);
 $('#mist').style.setProperty('--fog','rgb('+fog.join(',')+')');$('#mist').style.setProperty('--fog2','rgba('+fog.join(',')+',.55)')
}
const skyTones=[[24,16,84],[18,15,78],[34,15,80],[14,17,78],[29,17,90],[13,11,60]];
function mix2(a,b,t){return a.map((v,i)=>Math.round(v*(1-t)+b[i]*t))}
// 顶上的云，只画一次。
for(let i=0;i<2;i++){
 const c=document.createElement('canvas');c.width=760;c.height=230;const g=c.getContext('2d');$('#mist').append(c);
 if(g)queuePaint({first:true,maker:paintScene('mist',g,c.width,c.height),done(){
  if(i){g.globalCompositeOperation='copy';g.setTransform(-1,0,0,1,c.width,0);g.drawImage(c,0,0)}}})
}
/* 答题页的底：把这段风景缩得很小再放大，自然虚化。 */
const deskView=document.createElement('canvas'),dapple=document.createElement('canvas');
deskView.id='desk-view';dapple.id='dapple';deskView.setAttribute('aria-hidden','true');dapple.setAttribute('aria-hidden','true');
$('#question-page').insertBefore(deskView,$('#question-page').firstChild);$('#question-page').append(dapple);
let deskTheme=-1;
function dressView(theme){
 deskTheme=theme;
 const g=deskView.getContext('2d');if(!g)return;
 const w=root0.clientWidth,h=root0.clientHeight,source=regions[theme].querySelector('canvas');
 const small=(from,sh)=>{const a=document.createElement('canvas');a.width=108;a.height=Math.max(60,Math.round(108*h/w));a.getContext('2d').drawImage(from,0,from.height*sh,from.width,from.height*(.82-sh),0,0,a.width,a.height);
  // 一级级放大，色块之间自然揉开。
  let now=a;for(const wide of [30,52,96,190]){const c=document.createElement('canvas');c.width=wide;c.height=Math.round(wide*a.height/a.width);const f=c.getContext('2d');f.imageSmoothingEnabled=true;if('imageSmoothingQuality' in f)f.imageSmoothingQuality='high';f.drawImage(now,0,0,c.width,c.height);if(wide>30){f.globalAlpha=.5;f.drawImage(now,-wide/60,0,c.width,c.height);f.drawImage(now,0,wide/60,c.width,c.height)}now=c}
  deskView.width=now.width;deskView.height=now.height;deskView.getContext('2d').drawImage(now,0,0)};
 if(source){small(source,.16);return}
 const c=document.createElement('canvas');c.width=Math.round(Math.min(260,w*.5));c.height=Math.round(c.width*h*1.25/w);
 queuePaint({first:true,maker:paintScene(scenic[theme][0],c.getContext('2d'),c.width,c.height),done(){if(deskTheme===theme)small(c,.16)}})
}
const root0=document.documentElement;
{
 // 窗外的枝叶影子
 dapple.width=300;dapple.height=500;const g=dapple.getContext('2d'),r=rng(77);
 const leaf=(x,y,s,a,alpha)=>{g.save();g.translate(x,y);g.rotate(a);for(const k of [1.25,1.1,.95]){g.globalAlpha=alpha/3;g.beginPath();g.moveTo(-s*k,0);g.quadraticCurveTo(0,-s*.62*k,s*k,0);g.quadraticCurveTo(0,s*.62*k,-s*k,0);g.fill()}g.restore()};
 if(g){g.fillStyle=g.strokeStyle='#54408a';g.lineCap='round';
  for(const [bx,by,a,L,n] of [[312,20,2.62,215,15],[310,120,2.95,150,10],[-10,330,.12,150,11],[215,-12,1.95,140,9],[312,410,3.3,120,8]]){
   const at=t=>[bx+Math.cos(a+t*.3)*L*t,by+Math.sin(a+t*.3)*L*t];
   g.globalAlpha=.4;g.lineWidth=2.6;g.beginPath();g.moveTo(bx,by);for(let i=1;i<=8;i++)g.lineTo(...at(i/8));g.stroke();
   for(let i=1;i<=n;i++){const [x,y]=at(i/n),s=11+r()*9;for(const side of [-1,1])leaf(x+Math.cos(a+side*.9)*s*.9,y+Math.sin(a+side*.9)*s*.9,s,a+side*(.65+r()*.4),.75)}
  }}
}
