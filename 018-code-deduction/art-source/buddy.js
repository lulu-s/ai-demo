/* 守月人：尖帽、斗篷、一盏月亮灯。小猫或小兔由头像决定，每段风景换一身。光从右上方的月亮来。 */
const strokes=(list,color,width,opacity)=>'<path d="'+list+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" fill="none" opacity="'+opacity+'"/>';
const hats=[
 // 每顶帽子的小饰物：红叶、贝壳、橡果、雪绒、樱花、星星。
 '<path d="M14 8Q9 0 14-6 22-3 21 6 18 10 14 8Z" fill="url(#g-leaf)"/><path d="M15 7Q15 1 16-3" stroke="#ffd0a0" stroke-width=".7" fill="none"/>',
 '<path d="M12 8Q9-1 17-2 25-1 22 8 17 11 12 8Z" fill="url(#g-rose)"/><path d="M17 8V0m-2.500 8L13 2m6.500 6L21 2" stroke="#8a2f6a" stroke-width=".8" fill="none"/>',
 '<path d="M12 2q5-6 10 0v3H12Z" fill="url(#g-wood)"/><path d="M12.500 5h9q-.5 5-4.500 6.500Q13 10 12.500 5Z" fill="url(#g-orange)"/><path d="M17-1v-3" stroke="#8a4a50" stroke-width="1.300"/>',
 '',
 '<g fill="url(#g-rose)"><circle cx="17" cy="-1.500" r="3.200"/><circle cx="21" cy="1.500" r="3.200"/><circle cx="19.500" cy="6" r="3.200"/><circle cx="14.500" cy="6" r="3.200"/><circle cx="13" cy="1.500" r="3.200"/></g><circle cx="17" cy="2.800" r="2" fill="url(#g-gold)"/>',
 '<path d="m17-5 2.300 4.400 4.900.8-3.500 3.500.8 4.900L17 6.300l-4.500 2.300.8-4.900L9.800.2l4.900-.8Z" fill="url(#g-gold)"/>'
];
function hatArt(theme){
 const frost=theme===3;
 return '<path d="M16 11Q21-5 25-12 31-23 44-18 37-16 38-9 40 2 45 10 30 16 16 11Z" fill="url(#h-'+theme+')"/>'+
  '<path d="M38-9Q40 2 45 10l-4 1.500Q37 1 35-7 34-14 40-17.500 37-14 38-9Z" fill="#ffdf9c" opacity=".5"/>'+
  strokes('M24-6q2-5 4-7M22 2q1-5 3-8M28 3q0-5 2-9M33 5q0-6-1-10','#fff',.7,.22)+
  '<path d="M33-4a4.500 4.500 0 1 0 2.500 7.600A5.500 5.500 0 0 1 33-4Z" fill="url(#g-moon)"/>'+
  '<path d="M17 8Q30 13 44 7l1.500 4Q30 17 15.500 12Z" fill="url(#g-gold)"/>'+
  '<path d="M4 15Q14 8 17 10.500 30 15 44 9.500 50 7 57 11 51 20 31 20 11 21 4 15Z" fill="url(#h-'+theme+')"/>'+
  '<path d="M57 11Q51 20 31 20 46 17 57 11Z" fill="#ffdf9c" opacity=".75"/>'+
  '<path d="M8 15.500Q18 18.500 31 17.800 44 17 52 12.500" stroke="#ffe9c0" stroke-width=".9" stroke-dasharray="2 1.900" stroke-linecap="round" fill="none"/>'+
  (frost?'<g fill="url(#g-cream)"><circle cx="44" cy="-18" r="4.600"/><path d="M4 15q1-4 5-3 2-4 6-1 4-2 7 1 4-2 7 1 4-2 7 0 4-3 7-1 4-3 7 0 5 0 5 3-2 5-6 4-2 3-6 1-3 3-7 1-4 3-7 1-4 3-7 0-4 2-7-1-4 1-6-1-5 0-5-4Z"/></g>':'')+
  hats[theme]
}
function headArt(theme,cat){
 const fur='url(#'+(cat?'g-cat':'g-bunny')+')',inner=cat?'#ffd9b0':'#ff9fb4',deep=cat?'#a03a4a':'#a583c4',pale=cat?'#fff0cf':'#fffdf2';
 const ears=cat?
  '<g class="b-ear"><path d="M11 21Q4 5 7-3 19 0 27 12Z" fill="'+fur+'"/><path d="M12 15Q8 6 10 1 17 4 21 11Z" fill="'+inner+'"/></g><g class="b-ear right"><path d="M49 21Q57 5 54-3 41 0 33 12Z" fill="'+fur+'"/><path d="M48 15Q53 6 51 1 44 4 39 11Z" fill="'+inner+'"/><path d="M54-3Q57 5 49 21q3-12 5-24Z" fill="#ffeab8" opacity=".9"/></g>':
  '<g class="b-ear"><path d="M17 17Q-4 6-1-13 12-14 26 10Z" fill="'+fur+'"/><path d="M15 11Q3 2 3-8 12-7 20 9Z" fill="'+inner+'" opacity=".85"/></g><g class="b-ear right"><path d="M43 17Q64 6 61-13 48-14 34 10Z" fill="'+fur+'"/><path d="M45 11Q57 2 57-8 48-7 40 9Z" fill="'+inner+'" opacity=".85"/><path d="M61-13Q64 6 43 17 59 4 61-13Z" fill="#fff3c8"/></g>';
 return ears+'<path d="M30 9C47 9 52 19 51 28 50 39 41 43 30 43S10 39 9 28C8 19 13 9 30 9Z" fill="'+fur+'"/>'+
  // 毛的笔触：左下暗，右侧迎着月光。
  strokes('M11 31l-2.500 2.500M12.500 35l-3 2.500M16 38.500l-2.500 3M21 41l-1.500 2.500M12 25l-2.500 1M15 33l-2 2.500M20 37l-2 2.500',deep,1.100,.6)+
  strokes('M49 24l3 .5M49.500 29l3 1.500M48 34l3 2M44.500 38l2.500 2.500M39 41l1.500 2.500M46 30l2 1.500',pale,1.100,.9)+
  (cat?strokes('M30 20v4M25.500 20.500l.8 3M34.500 20.500l-.8 3M10.500 28l4.500 1M10.500 32.500l4.500-.5M49.500 28l-4.500 1M49.500 32.500l-4.500-.5','#a5383c',1.400,.75):'')+
  '<ellipse cx="30" cy="35" rx="8" ry="5.600" fill="'+pale+'" opacity=".85"/>'+
  '<ellipse cx="15.500" cy="33.500" rx="3.600" ry="2.200" fill="#ff6f7c" opacity=".6"/><ellipse cx="44.500" cy="33.500" rx="3.600" ry="2.200" fill="#ff6f7c" opacity=".6"/>'+
  '<g class="b-look"><g class="b-open"><ellipse cx="21" cy="28" rx="3.700" ry="4.600" fill="#1b0f42"/><ellipse cx="39" cy="28" rx="3.700" ry="4.600" fill="#1b0f42"/><path d="M18.500 30q2.500 3 5 0-.5 2.600-2.500 2.600T18.500 30Zm18 0q2.500 3 5 0-.5 2.600-2.500 2.600T36.500 30Z" fill="#8a4fc0" opacity=".9"/><circle cx="22.400" cy="26.300" r="1.600" fill="#ffe9b0"/><circle cx="40.400" cy="26.300" r="1.600" fill="#ffe9b0"/><circle cx="19.700" cy="29.600" r=".7" fill="#fff"/><circle cx="37.700" cy="29.600" r=".7" fill="#fff"/></g></g>'+
  '<g fill="none" stroke="#3a1a50" stroke-linecap="round" stroke-linejoin="round"><path class="b-joy" d="M17 29q4-6 8 0m10 0q4-6 8 0" stroke-width="2.200"/><path class="b-doze" d="M17 28q4 4 8 0m10 0q4 4 8 0" stroke-width="2.200"/><path class="b-worry" d="m16.500 22.500 7-2.500m20 2.500-7-2.500" stroke-width="1.700"/><path class="b-mouth" d="M30 35v1.500q-1.800 2.300-3.800.6m3.800-.6q1.800 2.300 3.800.6" stroke-width="1.300"/></g>'+
  '<path class="b-smile" d="M25.500 35.500q4.500 8 9 0-4.500 1.500-9 0Z" fill="#c22a55"/><path d="M27.800 32.600q2.200-1.300 4.400 0-.3 2.400-2.200 2.600-1.900-.2-2.200-2.600Z" fill="'+(cat?'#b8324c':'#e8587c')+'"/>'+
  '<path class="b-sweat" d="M53 18q-5 7 0 8t0-8Z" fill="#a9d8ff"/><g class="b-hat">'+hatArt(theme)+'</g>'
}
function cloakArt(theme,cat){
 const fur='url(#'+(cat?'g-cat':'g-bunny')+')',pale=cat?'#ffe6bd':'#fffaf0';
 return '<path d="M19 39Q12 48 8 61q5 4 11 2 5 3 11 1 6 2 11-1 6 2 11-2Q48 48 41 39Z" fill="url(#c-'+theme+')"/>'+
  '<path d="M41 39Q48 48 52 61q-2 2-5 2.200Q46 49 38 41Z" fill="#ffdf9c" opacity=".5"/>'+
  strokes('M17 47q-3 6-4 11M23 50q-2 6-2 11M37 50q2 6 2 11','#160a40',1,.35)+
  '<path d="M9.500 58.500q5 3.500 10 1.800 5 2.600 10.500.8 5.500 1.800 10.500-.8 5 1.700 10-1.800" stroke="#ffd27a" stroke-width="1" stroke-dasharray="2 1.800" stroke-linecap="round" fill="none"/>'+
  '<path d="M22 40q8 5 16 0-1 8-4 9l-1.500 3-2.500-2.500-2.500 2.500L26 49q-3-1-4-9Z" fill="'+pale+'"/><path d="M17 40Q30 48 43 40l1 3.500Q30 51 16 43.500Z" fill="url(#h-'+theme+')"/><circle cx="30" cy="46.500" r="2.300" fill="url(#g-moon)"/>'+
  '<path class="b-arm" d="M18 44q-9 3-8 10 4 4 8-1.500Z" fill="url(#c-'+theme+')"/>'
}
function buddyArt(theme){
 const cat=getPlayer().badge==='player-cat',fur='url(#'+(cat?'g-cat':'g-bunny')+')';
 return '<svg viewBox="0 -20 60 88" aria-hidden="true"><g class="b-all">'+
  (cat?'<path class="b-tail" d="M44 61Q63 62 58 46q-2-5-6-2 4 0 3.500 5Q54 56 43 55Z" fill="'+fur+'"/>':'<circle cx="49" cy="58" r="5" fill="'+fur+'"/>')+
  '<ellipse cx="22" cy="64" rx="6.500" ry="3.400" fill="'+fur+'"/><ellipse cx="38" cy="64" rx="6.500" ry="3.400" fill="'+fur+'"/>'+cloakArt(theme,cat)+
  '<g class="b-arm right"><path d="M51 52v3" stroke="#ffcf8a" stroke-width="1.200"/><circle cx="51" cy="59" r="11" fill="url(#g-halo)"/><circle cx="51" cy="59" r="4.800" fill="url(#g-moon)"/><g fill="#dd9f4e" opacity=".6"><circle cx="49.500" cy="58" r="1.100"/><circle cx="52.600" cy="61" r="1.300"/></g><path d="M42 44q10 2 10 8-4 4-10 0Z" fill="url(#c-'+theme+')"/><circle cx="51" cy="52" r="2.400" fill="'+fur+'"/></g>'+
  '<g class="b-head">'+headArt(theme,cat)+'</g></g></svg>'
}
// 头像：同一个守月人的半身像，其余徽章也放进月夜里。
const portraitSky='<rect stroke="none" width="48" height="48" fill="url(#g-night)"/><circle cx="37" cy="11" r="15" fill="url(#g-halo)"/><circle cx="37" cy="11" r="6.500" fill="url(#g-moon)"/><g fill="#fff3d0"><circle cx="7" cy="9" r=".8"/><circle cx="13" cy="4" r=".6"/><circle cx="5" cy="21" r=".6"/><circle cx="44" cy="24" r=".7"/></g><path d="M0 40q12-7 24-3t24-2v13H0Z" fill="#8a1a50"/><path d="M0 44q14-5 26-2t22-2v8H0Z" fill="#c42a48" opacity=".7"/>';
for(const [id,cat] of [['player-bunny',false],['player-cat',true]]){
 const symbol=document.getElementById(id);
 if(symbol)symbol.innerHTML=portraitSky+'<g transform="translate(1.800 16.400) scale(.74)">'+cloakArt(0,cat)+headArt(0,cat)+'</g>'
}
function badgeArt(id){
 return id.indexOf('player-')===0?icon(id):'<svg viewBox="0 0 48 48" stroke="none" aria-hidden="true">'+portraitSky+'<use href="#'+id+'" x="9" y="10" width="30" height="30"/></svg>'
}
