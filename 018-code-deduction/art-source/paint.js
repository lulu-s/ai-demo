/* 月亮果园：深靛的夜、浓烈的叶、一团团月光。每一笔的颜色由它离月亮多远决定。写成生成器，每画几笔让出主线程。 */
const discs=new Map();
function disc(color,hard){
 const id=color+(hard?1:0);
 if(!discs.has(id)){
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),fill=g.createRadialGradient(32,32,0,32,32,32);
  const tone=a=>'rgba('+[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)).join(',')+','+a+')';
  if(hard){fill.addColorStop(0,tone(1));fill.addColorStop(.8,tone(1));fill.addColorStop(1,tone(0))}
  else{fill.addColorStop(0,tone(1));fill.addColorStop(.35,tone(.6));fill.addColorStop(.7,tone(.16));fill.addColorStop(1,tone(0))}
  g.fillStyle=fill;g.fillRect(0,0,64,64);discs.set(id,c)
 }
 return discs.get(id)
}
// 暗部、固有色、亮部、贴着月亮的颜色。
const ramps={
 crimson:['#3b1263','#a5174a','#f23a4b','#ffb46e'],coral:['#4a1468','#c22a55','#ff6b57','#ffd08a'],amber:['#43124f','#b03a26','#ff8433','#ffe07a'],
 pink:['#46187a','#c02c8c','#ff6fae','#ffdcc0'],plum:['#2a1570','#6d2596','#c040a8','#ffa8a0'],teal:['#1b1b6e','#22509a','#3f9fc0','#e2f7c4'],
 frost:['#28227e','#5a5fc4','#a8b6f4','#fff2d0'],stone:['#1f165c','#473a94','#8872ba','#ffcfa2'],bark:['#1c1048','#4a2168','#8a4470','#ffb27c'],fur:['#35135e','#7a2064','#c04a6c','#ffb98c']
};
const rampSteps={};
function shade(name,t){
 let row=rampSteps[name];
 if(!row){const stops=ramps[name].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
  row=rampSteps[name]=Array.from({length:25},(_,i)=>{const p=i/24*3,k=Math.min(2,Math.floor(p)),f=p-k;return 'rgb('+stops[k].map((v,j)=>Math.round(v+(stops[k+1][j]-v)*f)).join(',')+')'})}
 return row[Math.max(0,Math.min(24,Math.round(t*24)))]
}
function* paintScene(id,g,W,H){
 const u=H/830,wide=W/u,r=rng(id.length*977+id.charCodeAt(0)*31),pick=a=>a[Math.floor(r()*a.length)],X=f=>f*W,Y=f=>f*H,TAU=6.2832;
 const lamps=[];
 const lit=(x,y)=>{let v=0;for(const [a,b,R,k] of lamps){const dx=(x-a)/R,dy=(y-b)/R,d=dx*dx+dy*dy;if(d<1)v+=k*(1-d)*(1-d)}return v>1?1:v};
 const dab=(x,y,rx,ry,color,alpha=1,hard=false)=>{g.globalAlpha=alpha;g.drawImage(disc(color,hard),x-rx,y-ry,rx*2,ry*2);g.globalAlpha=1};
 const glow=(x,y,s,color,alpha)=>{g.globalCompositeOperation='screen';dab(x,y,s,s,color,alpha);g.globalCompositeOperation='source-over'};
 const leaf=(x,y,s,a,color)=>{const c=Math.cos(a)*s,d=Math.sin(a)*s;g.fillStyle=color;g.beginPath();g.moveTo(x-c,y-d);g.quadraticCurveTo(x-d*.62,y+c*.62,x+c,y+d);g.quadraticCurveTo(x+d*.62,y-c*.62,x-c,y-d);g.fill()};
 // 夜空：先铺底色，再用长笔触一层层扫。
 const night=(stops,tones,y1=.5)=>{
  const f=g.createLinearGradient(0,0,0,H);stops.forEach(([a,c])=>f.addColorStop(a,c));g.fillStyle=f;g.fillRect(0,0,W,H);
  g.lineCap='round';for(let i=0;i<wide*.5;i++){const x=r()*W,y=Y(r()*y1),l=(30+r()*90)*u,b=(r()-.5)*16*u;g.strokeStyle=pick(tones);g.globalAlpha=.05+r()*.13;g.lineWidth=(3+r()*11)*u;g.beginPath();g.moveTo(x-l,y+b);g.quadraticCurveTo(x,y-14*u,x+l,y-b);g.stroke()}g.globalAlpha=1};
 const stars=(n,y1)=>{for(let i=0;i<n;i++){const s=(.6+Math.pow(r(),4)*1.6)*u;dab(r()*W,Y(r()*y1),s,s,pick(['#ffe9b0','#ffffff','#cdbbff']),.4+r()*.6,true)}};
 const moon=(x,y,s,phase=0,halo=1)=>{
  glow(x,y,s*4.6,'#a03a78',.34*halo);glow(x,y,s*2.5,'#ffb765',.62*halo);
  g.save();g.beginPath();g.arc(x,y,s,0,TAU);g.fillStyle='#ffe6a4';g.fill();g.clip();
  dab(x-s*.45,y+s*.55,s*1.05,s*.95,'#e8a94e',.75);dab(x+s*.3,y-s*.35,s*.85,s*.8,'#fffbe2',.9);
  g.lineCap='round';for(let i=0;i<(s>14*u?40:9);i++){const a=r()*TAU,q=r()*s*.95;g.strokeStyle=pick(['#fff6cf','#f5cd78','#ffdf96']);g.globalAlpha=.4;g.lineWidth=s*.07;g.beginPath();g.arc(x,y,q,a,a+.5+r()*.6);g.stroke()}g.globalAlpha=1;
  for(const [a,b,q] of [[-.35,-.3,.22],[.32,.12,.17],[-.1,.42,.25],[.1,-.55,.12],[-.62,.2,.13],[.55,-.32,.1],[.5,.55,.14]]){g.fillStyle='#d99a4a';g.globalAlpha=.75;g.beginPath();g.ellipse(x+a*s,y+b*s,q*s,q*s*.88,.3,0,TAU);g.fill();g.fillStyle='#f3c56f';g.globalAlpha=.8;g.beginPath();g.ellipse(x+a*s+q*s*.16,y+b*s+q*s*.2,q*s*.74,q*s*.62,.3,0,TAU);g.fill()}
  g.globalAlpha=1;if(phase){g.fillStyle='#2b1f7c';g.beginPath();g.arc(x+phase*s,y-s*.12,s*1.02,0,TAU);g.fill();g.globalAlpha=.35;g.strokeStyle='#8d74d8';g.lineWidth=s*.08;g.beginPath();g.arc(x,y,s*.94,0,TAU);g.stroke()}
  g.restore();g.globalAlpha=1};
 const hills=(y,amp,len,color,edge)=>{const a=r()*9,b=r()*9,top=x=>Y(y)-amp*u*(.6*Math.sin(x/(len*u)+a)+.4*Math.sin(x/(len*u)*2.3+b));
  g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+8*u;x+=8*u)g.lineTo(x,top(x));g.lineTo(W+8*u,H);g.fillStyle=color;g.fill();
  g.lineCap='round';for(let i=0;i<wide*.5;i++){const x=r()*W,q=top(x)+Math.pow(r(),1.6)*70*u;g.strokeStyle=edge;g.globalAlpha=.08+r()*.16;g.lineWidth=(1+r()*4)*u;g.beginPath();g.moveTo(x,q);g.lineTo(x+(10+r()*26)*u,q+(r()-.3)*12*u);g.stroke()}g.globalAlpha=1;return top};
 // 草：从远到近，越近越长，叶尖比根亮。
 function* grass(top,y1,n,ramp,size,base=0){
  const rows=Array.from({length:Math.round(n)},()=>Math.pow(r(),.75)).sort((a,b)=>a-b);let i=0;
  for(const t of rows){const x=r()*(W+20*u)-10*u,y0=top(x),y=y0+(y1(x)-y0)*t+3*u,k=.55+.75*t,h=size*u*k*(.55+r()*.75),b=(r()-.5)*h*.9,w=(1.1+r()*1.1)*u*k,v=lit(x,y-h*.5);
   g.fillStyle=shade(ramp,base+.1+r()*.32+v*.75);g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w*.3+b*.2,y-h*.6,x+b,y-h);g.quadraticCurveTo(x+w+b*.3,y-h*.5,x+w,y);g.fill();
   if(++i%260===0)yield}
 }
 const ground=(top,ramp,depth=120)=>{g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+8*u;x+=8*u)g.lineTo(x,top(x));g.lineTo(W+8*u,H);const f=g.createLinearGradient(0,top(W/2),0,top(W/2)+depth*u);f.addColorStop(0,shade(ramp,.24));f.addColorStop(1,shade(ramp,.05));g.fillStyle=f;g.fill()};
 // 石墙：一块块错缝的石头，上沿被月光擦亮。
 function* wall(top,h,cell=26){
  g.beginPath();for(let x=0;x<=W+8*u;x+=8*u)x?g.lineTo(x,top(x)):g.moveTo(x,top(x));for(let x=W+8*u;x>=0;x-=8*u)g.lineTo(x,top(x)+h*u);g.fillStyle='#160f48';g.fill();
  const rows=Math.max(2,Math.round(h/13)),rh=h*u/rows;let n=0;
  for(let k=rows-1;k>=0;k--){let x=-r()*cell*u;
   while(x<W){const w=cell*u*(.6+r()*.75),j=()=>(r()-.5)*2.6*u,ya=top(x)+k*rh,yb=top(x+w)+k*rh,v=lit(x+w/2,ya),lift=k?0:(2+r()*3)*u,t=.12+r()*.22+v*.85;
    const p=[[x+u+j()*.4,ya+u-lift+j()],[x+w-u,yb+u-lift+j()],[x+w-u+j()*.4,yb+rh-u],[x+u,ya+rh-u]];
    g.fillStyle=shade('stone',t);g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.fill();
    g.strokeStyle=shade('stone',t+.2);g.lineWidth=u*.8;g.globalAlpha=.4;for(let q=0;q<3;q++){const a=x+w*(.15+r()*.5),b=ya+rh*(.25+r()*.55);g.beginPath();g.moveTo(a,b);g.lineTo(a+w*.28,b+(r()-.5)*4*u);g.stroke()}
    g.globalAlpha=k?.5:.95;g.strokeStyle=k?shade('stone',t+.24):shade('coral',.42+v*.6+r()*.15);g.lineWidth=(k?1:2.1)*u;g.beginPath();g.moveTo(...p[0]);g.lineTo(...p[1]);g.stroke();g.globalAlpha=1;
    x+=w;if(++n%70===0)yield}}
 }
 // 树：枝干分叉，叶子按簇点上去，朝月亮的一侧发亮，再挂上月亮。
 function* tree(x,y,s,ramp,fruit=2,lean=0){
  const tips=[];g.lineCap='round';
  const limb=(a,b,ang,len,w,d)=>{const c=a+Math.cos(ang)*len,e=b+Math.sin(ang)*len,m=(r()-.5)*len*.25;
   for(let i=0;i<4;i++){g.strokeStyle=shade('bark',[.05,.22,.42,.6][i]+lit(c,e)*.45);g.lineWidth=w*[1,.72,.34,.12][i];const o=w*[0,.06,.2,.34][i];g.beginPath();g.moveTo(a+o,b);g.quadraticCurveTo((a+c)/2+m+o,(b+e)/2,c+o*.7,e);g.stroke()}
   if(d)for(let i=0;i<(d===2?3:2);i++)limb(c,e,ang+(i-(d===2?1:.5))*(.62+r()*.3),len*(.58+r()*.2),w*.55,d-1);else tips.push([c,e])};
  limb(x,y,-1.57+lean,s*.42,s*.085,2);yield;
  const heads=tips.map(([a,b])=>[a,b,s*(.15+r()*.07)]);heads.push([x+lean*s*.5,y-s*.86,s*.24],[x-s*.2,y-s*.7,s*.2],[x+s*.22,y-s*.72,s*.2]);
  const size=Math.max(2.1*u,s*.026),per=Math.min(150,Math.round(s/u*.62));let n=0;
  for(const layer of [0,1,2])for(const [a,b,q] of heads){
   for(let i=0;i<per*[.6,.75,.5][layer];i++){const an=r()*TAU,d=Math.sqrt(r())*q*(layer===0?1.18:1.05),px=a+Math.cos(an)*d*1.18,py=b+Math.sin(an)*d*.86,up=(b-py)/q*.17+(px-a)/q*.08,v=lit(px,py);
    leaf(px,py,size*(.75+r()*.8),r()*3.1,shade(ramp,[.04,.3,.52][layer]+r()*.17+up+v*[.3,.5,.5][layer]))}
   if(++n%3===0)yield}
  for(let i=0;i<fruit;i++){const [a,b,q]=heads[Math.floor(r()*heads.length)],px=a+(r()-.5)*q,py=b+q*(.75+r()*.35),z=s*(.034+r()*.022);g.strokeStyle=shade('bark',.5);g.lineWidth=u;g.beginPath();g.moveTo(px,py-z*2.6);g.lineTo(px,py-z);g.stroke();moon(px,py,z,pick([0,.62,-.7,.9]),.7)}
 }
 const mushroom=(x,y,s,ramp)=>{const v=lit(x,y);g.fillStyle=shade('frost',.35+v*.6);g.beginPath();g.moveTo(x-s*.16,y);g.quadraticCurveTo(x-s*.1,y-s*.4,x-s*.13,y-s*.6);g.lineTo(x+s*.13,y-s*.6);g.quadraticCurveTo(x+s*.1,y-s*.3,x+s*.18,y);g.fill();
  g.fillStyle=shade(ramp,.3+v*.35);g.beginPath();g.moveTo(x-s*.5,y-s*.48);g.bezierCurveTo(x-s*.45,y-s*1.12,x+s*.45,y-s*1.12,x+s*.5,y-s*.48);g.quadraticCurveTo(x,y-s*.36,x-s*.5,y-s*.48);g.fill();
  g.save();g.clip();dab(x+s*.2,y-s*.86,s*.42,s*.26,ramp==='plum'?'#ff9ad0':'#ffd08a',.7);g.restore();for(const [a,b,q] of [[-.24,-.68,.07],[.02,-.84,.08],[.26,-.66,.06],[.06,-.58,.05]])dab(x+a*s,y+b*s,q*s,q*s*.85,'#fff3d8',.92,true)};
 const shrooms=(top,n,y1,s)=>{for(let i=0;i<n;i++){const x=r()*W,d=r()*y1*u;for(let k=0;k<2+r()*3;k++)mushroom(x+(r()-.5)*s*2.6*u,top(x)+d+r()*6*u,s*u*(.6+r()*.7),pick(['coral','plum','amber']))}};
 // 月光照到的地方开花。
 const bloom=(top,y1,n)=>{for(let i=0;i<n;i++){const x=r()*W,y=top(x)+r()*y1*u,v=lit(x,y);if(v<.16||r()>v*1.7)continue;const s=(1.4+r()*1.8)*u;for(let k=0;k<5;k++)dab(x+Math.cos(k*1.257)*s,y+Math.sin(k*1.257)*s*.7,s,s*.8,pick(['#fff4d2','#ffd7e2','#ffe9b0']),.96,true);dab(x,y,s*.6,s*.5,'#ff9b3d',1,true)}};
 const fireflies=(n,y0,y1)=>{for(let i=0;i<n;i++){const x=r()*W,y=Y(y0+r()*(y1-y0)),s=(1+r()*1.3)*u;glow(x,y,s*6,'#38d6b0',.5);dab(x,y,s,s,'#c4ffe8',1,true)}};
 const ladder=(x,y,h,a)=>{g.save();g.translate(x,y);g.rotate(a);g.lineCap='round';const v=lit(x,y-h/2);for(const [o,w] of [[0,3],[.7,1.2]]){g.strokeStyle=shade('amber',(o?.72:.42)+v*.3);g.lineWidth=w*u;for(const k of [-1,1]){g.beginPath();g.moveTo(k*8*u+o*u,0);g.lineTo(k*6*u+o*u,-h);g.stroke()}for(let q=1;q<h/(13*u);q++){g.beginPath();g.moveTo(-8*u,-q*13*u-o*u);g.lineTo(8*u,-q*13*u-o*u);g.stroke()}}g.restore()};
 const bunny=(x,y,s,d=1)=>{const v=lit(x,y);g.save();g.translate(x,y);g.scale(d,1);const c=shade('frost',.6+v*.4),e=shade('pink',.5+v*.3);g.fillStyle=c;glow(0,-s*.6,s*1.6,'#c060a0',.35);g.fillStyle=c;
  for(const a of [-.22,.12]){g.save();g.translate(s*.32,-s*.95);g.rotate(a);g.beginPath();g.ellipse(0,-s*.36,s*.1,s*.4,0,0,TAU);g.fill();g.fillStyle=e;g.beginPath();g.ellipse(0,-s*.34,s*.045,s*.28,0,0,TAU);g.fill();g.fillStyle=c;g.restore()}
  g.beginPath();g.ellipse(0,-s*.36,s*.5,s*.38,-.12,0,TAU);g.fill();g.beginPath();g.ellipse(s*.34,-s*.78,s*.27,s*.25,0,0,TAU);g.fill();dab(-s*.5,-s*.34,s*.15,s*.15,'#fff3d8',.95,true);dab(s*.44,-s*.82,s*.045,s*.055,'#1b1048',1,true);g.restore()};
 const near=(x,y,s,a,color,alpha)=>{for(let i=0;i<7;i++){g.globalAlpha=alpha/4.5;leaf(x,y,s*(1.16-i*.055),a,color)}g.globalAlpha=1};
 const haze=(y,h,color,alpha)=>{g.globalCompositeOperation='screen';for(let i=0,n=Math.ceil(wide/110)+2;i<n;i++)dab((i-.5+r())*W/(n-1),Y(y),190*u,h*u,color,alpha);g.globalCompositeOperation='source-over'};
 const water=(y0,y1,sx)=>{const f=g.createLinearGradient(0,Y(y0),0,Y(y1));f.addColorStop(0,'#5a2f9a');f.addColorStop(.3,'#2f2a8c');f.addColorStop(1,'#15134f');g.fillStyle=f;g.fillRect(0,Y(y0),W,Y(y1-y0));g.lineCap='round';
  for(let i=0;i<wide*1.5;i++){const t=Math.pow(r(),1.4),x=r()*W,y=Y(y0+(y1-y0)*t),l=(6+30*t)*u*(.4+r());g.strokeStyle=pick(['#6a4fc0','#3f49b8','#a0488f','#1d1a66','#3f8fb8']);g.globalAlpha=.16+r()*.3;g.lineWidth=(.8+3*t)*u;g.beginPath();g.moveTo(x-l,y);g.quadraticCurveTo(x,y-3*u*t,x+l,y);g.stroke()}
  for(let i=0;i<190;i++){const t=Math.pow(r(),1.2),y=Y(y0+(y1-y0)*t),x=sx+(r()+r()-1)*(16+80*t)*u,l=(3+16*t)*u*(.4+r());g.strokeStyle=pick(['#fff0bd','#ffd27a','#ff9d6c']);g.globalAlpha=(.95-.55*t)*(.4+r()*.6);g.lineWidth=(1+2.2*t)*u;g.beginPath();g.moveTo(x-l,y);g.lineTo(x+l,y);g.stroke()}g.globalAlpha=1};
 const arc=(y,bow,wob=5)=>{const p=r()*9;return x=>{const t=x/W*2-1;return Y(y)+bow*u*t*t+wob*u*Math.sin(x/(70*u)+p)}},shift=(f,d)=>x=>f(x)+d*u;
 const row=function*(top,n,s,ramp,fruit){for(let i=0;i<n;i++){const x=(i+.15+r()*.7)*W/n;yield* tree(x,top(x)+6*u,s*u*(.8+r()*.45),ramp,fruit,(r()-.5)*.2)}},span=k=>Math.max(1,Math.round(wide/k));

 if(id==='mist'){
  // 头顶垂下来的一片叶，远处暗，近处亮，中间漏几点月光。
  lamps.push([X(.2),H*.5,W*.22,.55],[X(.83),H*.42,W*.2,.6]);
  for(const [n,deep,z,base] of [[900,.92,7,.02],[950,.8,6,.2],[620,.66,5.2,.42]]){
   for(let i=0;i<n;i++){const x=r()*W,edge=H*deep*(.62+.2*Math.sin(x/W*17+n)+.15*Math.sin(x/W*41)),y=Math.pow(r(),.8)*edge;leaf(x,y,(z*.6+r()*z)*H/170,r()*3.1,shade('crimson',base+r()*.18+lit(x,y)*.45-(1-y/H)*.12));if(i%240===239)yield}}
  return
 }
 const looks={
  meadow:{hue:'crimson',field:'crimson',sky:[[0,'#1a1260'],[.22,'#3a1a80'],[.4,'#7c2a86'],[1,'#1b1464']],far:'#2c1a78',moon:[.76,.17,34]},
  sea:{hue:'coral',field:'coral',sky:[[0,'#141158'],[.2,'#2c2190'],[.36,'#a03a80'],[1,'#14134f']],far:'#2a1f80',moon:[.66,.2,46]},
  forest:{hue:'amber',field:'amber',sky:[[0,'#241058'],[.2,'#5a1f7c'],[.4,'#b03a62'],[1,'#22104f']],far:'#3a1870',moon:[.24,.19,32]},
  snow:{hue:'crimson',field:'frost',sky:[[0,'#0f1254'],[.22,'#22308f'],[.4,'#6a4aa8'],[1,'#1c1a66']],far:'#3a3fa0',moon:[.74,.16,36]},
  spring:{hue:'pink',field:'plum',sky:[[0,'#1f1262'],[.22,'#54248e'],[.4,'#c04a94'],[1,'#23135e']],far:'#3d1f88',moon:[.28,.17,36]},
  cosmos:{hue:'plum',field:'crimson',sky:[[0,'#0e0c42'],[.25,'#2a1a78'],[.45,'#5f2a90'],[1,'#17114f']],far:'#271a70',moon:[.3,.2,52]}
 }[id],{hue,field}=looks,[mx,my,ms]=looks.moon;
 lamps.push([X(mx),Y(my),300*u,.75]);
 night(looks.sky,['#4a2a9a','#7a2f98','#241c7a','#a03a80','#33309a']);yield;
 stars(wide*(id==='cosmos'?.9:.28),.34);if(id==='cosmos'){haze(.1,120,'#5a3fc0',.35);haze(.26,90,'#c04a90',.3)}
 moon(X(mx),Y(my),ms*u);yield;
 hills(.375,20,110,looks.far,'#a0508f');haze(.38,46,'#c0407c',.34);yield;
 if(id==='cosmos'){
  // 山丘原来是睡着的巨兔，只睁开一点眼睛看月亮。
  const bx=X(wide>620?.74:.72),by=Y(.3),s=126*u,fur=(cx,cy,rx,ry,n,base)=>{for(let i=0;i<n;i++){const a=r()*TAU,q=Math.sqrt(r()),x=cx+Math.cos(a)*q*rx,y=cy+Math.sin(a)*q*ry,k=base+(1-(y-cy+ry)/(2*ry))*.38-(x-cx)/rx*.2+r()*.12;g.strokeStyle=shade('fur',k);g.lineWidth=(1.4+r()*1.8)*u;g.beginPath();g.moveTo(x,y);g.lineTo(x+(x-cx)/rx*9*u+(r()-.5)*4*u,y+10*u);g.stroke()}};
  g.lineCap='round';for(const [dx,a] of [[-.2,-.2],[.3,.16]]){g.save();g.translate(bx+dx*s,by-s*.62);g.rotate(a);g.fillStyle=shade('fur',.16);g.beginPath();g.ellipse(0,-s*.5,s*.19,s*.62,0,0,TAU);g.fill();fur(0,-s*.5,s*.17,s*.58,260,.06);g.fillStyle=shade('coral',.34);g.globalAlpha=.75;g.beginPath();g.ellipse(-s*.02,-s*.46,s*.09,s*.46,0,0,TAU);g.fill();g.globalAlpha=1;g.restore();yield}
  g.fillStyle=shade('fur',.12);g.beginPath();g.ellipse(bx+s*.2,by+s*.55,s*1.25,s*.85,0,0,TAU);g.fill();fur(bx+s*.2,by+s*.5,s*1.2,s*.8,900,0);yield;
  g.fillStyle=shade('fur',.24);g.beginPath();g.ellipse(bx,by-s*.18,s*.62,s*.56,0,0,TAU);g.fill();fur(bx,by-s*.18,s*.58,s*.52,900,.12);yield;
  for(const k of [-1,1]){const ex=bx-s*.08+k*s*.31,ey=by-s*.2;g.fillStyle='#170c3a';g.beginPath();g.ellipse(ex,ey,s*.088,s*.105,0,0,TAU);g.fill();dab(ex-s*.02,ey-s*.03,s*.042,s*.042,'#ffe9b0',1,true);dab(ex+s*.035,ey+s*.04,s*.016,s*.016,'#ffffff',.9,true)}
  g.fillStyle=shade('pink',.5);g.beginPath();g.ellipse(bx-s*.08,by+s*.03,s*.055,s*.036,0,0,TAU);g.fill();g.strokeStyle='#ffd9b8';g.globalAlpha=.6;g.lineWidth=u;for(const k of [-1,1])for(let i=0;i<3;i++){g.beginPath();g.moveTo(bx-s*.08+k*s*.14,by+(.05+i*.03)*s);g.lineTo(bx-s*.08+k*s*.5,by+(i*.08-.02)*s);g.stroke()}g.globalAlpha=1;yield
 }
 const a=arc(.43,-10),b=arc(.565,20),c=arc(.72,-16),d=arc(.89,22);
 // 地上也有月亮，照出一圈圈亮处。
 const spots={meadow:[[.13,.53],[.88,.69],[.3,.86]],sea:[[.12,.8],[.9,.9]],forest:[[.86,.52],[.12,.68],[.8,.87]],snow:[[.14,.52],[.88,.7],[.2,.88]],spring:[[.86,.53],[.13,.7],[.82,.88]],cosmos:[[.14,.7],[.86,.88]]}[id];
 for(const [x,y] of spots)lamps.push([X(x),Y(y),115*u,1]);
 if(id==='sea'){
  yield* row(shift(a,-4),span(95),66,hue,1);water(.43,.8,X(mx));yield;
  const boat=(x,y,s)=>{g.fillStyle='#1a1048';g.beginPath();g.moveTo(x-s,y-s*.1);g.quadraticCurveTo(x,y+s*.75,x+s,y-s*.1);g.fill();g.strokeStyle=shade('amber',.75);g.lineWidth=2*u;g.beginPath();g.moveTo(x-s,y-s*.1);g.quadraticCurveTo(x,y+s*.12,x+s,y-s*.1);g.stroke();moon(x+s*.1,y-s*.32,s*.4);moon(x-s*.42,y-s*.16,s*.24,.6)};boat(X(.2),Y(.55),22*u);boat(X(.86),Y(.66),30*u);
  for(let i=0;i<span(16);i++){const x=r()*W,y=Y(.6+r()*.18),s=(7+r()*9)*u;g.fillStyle=shade('teal',.3+r()*.3+lit(x,y)*.4);g.beginPath();g.ellipse(x,y,s,s*.36,0,.3,TAU-.1);g.lineTo(x,y);g.fill();if(r()<.4)for(let k=0;k<6;k++)leaf(x+(k-2.5)*1.8*u,y-3*u,4.4*u,-1.57+(k-2.5)*.3,shade('pink',.5+r()*.3))}yield;
 }else{
  ground(a,field);yield* row(a,span(58),82,hue,1);yield* grass(a,b,wide*1.5,field,11);haze(.5,50,'#7a2a90',.3);
  yield* wall(b,30,20);
 }
 const mid=id==='sea'?arc(.79,14):b;
 if(id!=='sea'){ground(shift(b,28),field);yield* grass(shift(b,28),c,wide*2.1,field,16);yield* row(shift(b,38),span(150),128,hue,3);ladder(X(.9),Y(.665),78*u,-.14);shrooms(shift(b,44),span(80),40,11);bloom(shift(b,36),90,wide*1.6);yield;yield* wall(c,42,27)}
 const low=id==='sea'?mid:shift(c,40),floor=id==='sea'?d:d;
 ground(low,field,150);yield* grass(low,floor,wide*2.3,field,22);bloom(shift(low,10),110,wide*2);shrooms(shift(low,16),span(75),60,16);yield;
 for(const [x,y] of spots){const s=(y>.75?17:y>.6?14:11)*u;glow(X(x),Y(y),s*7,'#ff7a4a',.3);moon(X(x),Y(y),s)}
 bunny(X(.08),Y(.795),17*u);bunny(X(.93),Y(.595),12*u,-1);if(wide>620){bunny(X(.4),Y(.6),12*u);bunny(X(.62),Y(.81),18*u,-1)}yield;
 if(wide>620)yield* row(shift(low,30),span(420),210,hue,4);else yield* tree(X(r()<.5?.02:.98),Y(.88),205*u,hue,4);
 yield* wall(d,46,34);ground(shift(d,44),field,120);yield* grass(shift(d,44),()=>H+10*u,wide*1.8,field,30,.02);
 fireflies(span(17),.36,.98);
 // 贴着镜头的虚叶，框住画面。
 for(let i=0;i<span(60);i++){const side=r()<.5?0:1,x=X(side)+(side?-1:1)*r()*34*u;near(x,Y(.42+r()*.55),(16+r()*20)*u,r()*3.1,shade(hue,.4+r()*.35),.55)}
 const v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,'rgba(20,12,80,.25)');v.addColorStop(.4,'rgba(20,12,80,0)');v.addColorStop(1,'rgba(20,10,70,.3)');g.fillStyle=v;g.fillRect(0,0,W,H)
}
