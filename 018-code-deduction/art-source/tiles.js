// 未走到的石阶是夜里的石头，等月光照到才亮。
const stoneSide=['#1c1250','#17134f','#24104c','#171850','#22125a','#120d42'];
function mapStars(n,count){
 let html='';
 for(let j=0;j<count;j++){
  const side=j-(count-1)/2,center=side===0;
  html+='<g transform="translate('+(side*15.4)+' '+(center?-20.5:-17.5)+') rotate('+(side*12)+') scale('+(center?1:.86)+')">'+
   '<g class="map-star"><path d="M0-8.6 2.6-3.1 8.6-2.3 4.2 1.9 5.3 7.9 0 5-5.3 7.9-4.2 1.900-8.600-2.300-2.600-3.100Z" fill="url(#g-gold)" stroke="#b5682c" stroke-width="1.100" stroke-linejoin="round"/>'+
   '<path d="M.2-5.500 2-1.800 6-1.200 1.500.6Z" fill="#fff" opacity=".75"/></g>'+
   '</g>'
 }
 return html
}
function createChunk(k){
 const chunk=document.createElement('div');chunk.className='chunk';chunk.style.height=block+'px';
 const {cuts,slice,plate,hi,lo,left,right}=ribbon(k),whole=slice(0,10);
 // Compensate for the wider SVG viewport so tokens and illustrations stay circular.
 const ratio=block*400/(H*track.clientWidth);
 // 路面落在地上的影子用几层淡色叠出来，不用滤镜，滚动时不费力。
 let html='<svg class="road" viewBox="0 0 400 430" preserveAspectRatio="none"><g fill="#0c0730" stroke="#0c0730" stroke-linejoin="round" transform="translate(-5 14)"><path d="'+whole+'" opacity=".07" stroke-width="20"/><path d="'+whole+'" opacity=".09" stroke-width="10"/><path d="'+whole+'" opacity=".13" stroke-width="2"/></g>';
 const theme=themeFor(k*levelsPerChunk+1),[pic,pic2]=art[theme],shift=k%2?10:0;
 // 会动的东西各自成层，路面本身不动，滚动时不必整段重画。
 const pin=(x,y)=>'left:'+(x/4).toFixed(2)+'%;top:'+(y/H*100).toFixed(2)+'%;',unit=block/H,boxes={islet:'0 0 180 132',voyage:'0 0 142 139',boat:'0 0 150 105',airmail:'0 0 160 98',acorn:'0 0 144 108',tent:'0 0 170 112',snowpal:'0 0 142 111',cocoa:'0 0 142 112',kite:'0 0 152 110',bouquet:'0 0 158 110',planet:'0 0 160 110',crescent:'0 0 150 116'};
 let back='',front='';
 const decoration=(x,y,kind,w,h)=>'<svg class="sky-spot '+kind+'" viewBox="'+boxes[kind]+'" style="'+pin(x,H-y)+'width:'+w*unit+'px;height:'+h*unit+'px;margin:'+-h*unit/2+'px 0 0 '+-w*unit/2+'px"><use href="#'+kind+'"/></svg>';
 back+=decoration(right-169-shift,hi,pic,138+shift,106+shift)+decoration(left+176+shift,lo,pic2,166-shift,116-shift);
 let tops='';
 for(let i=0;i<10;i++){
  const n=k*levelsPerChunk+i+1,locked=!canOpen(state,n),active=state.active===n;
  const done=!locked&&state.entries[n]&&state.entries[n].done,started=active&&state.entries[n];
  const {x,y}=cuts[i*14+7],path=plate(i,32),inner=plate(i,28),digits=String(n).length;
  const size=locked?Math.min(20,45/digits):Math.min(done?31:35,84/(digits+.45));
  const stars=done?Math.min(3,Math.max(1,Math.trunc(state.entries[n].stars)||1)):0;
  const tint=paints[(i+3*k)%10],face=done?medals[stars].face:active?'url(#t-now)':locked?'url(#t-stone'+theme+')':tint;
  const side=done?medals[stars].side:active?'#7a1c4c':stoneSide[theme];
  const label='第 '+n+' 题'+(locked?'，未解锁':done?'，已解答，'+stars+' 星':started?'，答题中':'');
  if(active)back+='<i class="now-glow" style="'+pin(x,y)+'width:'+132*unit+'px;height:'+132*unit+'px;margin:'+-66*unit+'px 0 0 '+-66*unit+'px"></i>';
  if(done&&(n*7+k)%4===0)front+='<i class="twinkle" style="'+pin(x+(stars>1?14:5),y-23)+'animation-delay:-'+(n*1.73%4.6).toFixed(2)+'s"></i>';
  html+='<path d="'+path+'" transform="translate(0 6.500)" fill="'+side+'" stroke="'+side+'" stroke-width="5" stroke-linejoin="round"/>';
  tops+='<g class="tile'+(done?' done':'')+(active?' current':'')+(locked?' locked':'')+'" '+(done?'style="--medal-ink:'+medals[stars].ink+'" ':'')+'data-n="'+n+'" role="button" '+(locked?'tabindex="-1" aria-disabled="true"':'tabindex="0"')+' aria-label="'+label+'" '+(active?'aria-current="step"':'')+'>'+
   '<path d="'+path+'" class="face" fill="'+face+'" stroke="'+face+'" stroke-width="5" stroke-linejoin="round"/>'+
   (locked&&i%2?'<path d="'+path+'" fill="'+stoneSide[theme]+'" opacity=".22" pointer-events="none"/>':'')+
   '<path d="'+inner+'" fill="none" stroke="'+(locked?'#b9a4ef':'#fff6d8')+'" stroke-width="1.300" stroke-linejoin="round" opacity="'+(locked?.34:.75)+'" pointer-events="none"/><g transform="translate('+x+' '+y+') scale('+ratio+' 1)"><g class="ink">';
  if(active)tops+='<use href="#full-moon" x="-29" y="-29" width="58" height="58"/>';
  else if(n%5===0&&!locked)tops+='<use href="#burst" x="-30" y="-30" width="60" height="60"/>';
  if(locked)tops+='<use href="#level-lock" x="-20" y="-23" width="40" height="44"/>';
  tops+='<text text-anchor="middle" y="'+(size*.355+(locked?4.500:done?6:0)).toFixed(2)+'" font-size="'+size.toFixed(2)+'">'+n+'</text>';
  if(done)tops+=mapStars(n,stars);
  else if(started)tops+='<circle cx="21" cy="-21" r="4" fill="#fff"/>';
  if(active)tops+='<g class="pointer"><path d="M-10-40Q-12-43-8-43H8Q12-43 10-40L2-30Q0-28-2-30Z" fill="url(#g-coral)"/></g>';
  tops+='</g></g></g>'
 }
 chunk.innerHTML=back+html+tops+'</svg>'+front;
 track.append(chunk);live.set(k,chunk);return chunk
}
