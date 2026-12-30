(() => {
  const names = ['密码小径','一路有数','咔哒开锁！','数字侦探社','四位密码','谜题漫游记'];
  const notes = ['沿着小路解谜','数字谐音梗','听见开锁的声音','像侦探一样找线索','玩法一目了然','带着谜题去旅行'];
  const letters = 'ABCDEF';
  const sans = 'PingFang SC,Microsoft YaHei,system-ui,sans-serif';
  const pen = 'Kaiti SC,STKaiti,KaiTi,serif';
  const book = 'Songti SC,STSong,SimSun,serif';
  const ink = '#342539', paper = '#fff9e6';
  const star = (x,y,s=1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-13Q2-2 11 0Q2 2 0 13Q-2 2-11 0Q-2-2 0-13Z" fill="#ffce48" stroke="${ink}" stroke-width="2.5"/>`;
  function word(i,plain){
    const chars=[...names[i]];
    const text=(content,x,y,size,font,color,stroke='none',width=0,angle=0)=>
      `<text transform="translate(${x} ${y}) rotate(${angle})" font-family="${font}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${color}" stroke="${stroke}" stroke-width="${width}" paint-order="stroke">${content}</text>`;
    const type=(size,font,color,spacing,y,angles=[],offsets=[],edge=8) => {
      const line=(outer)=>chars.map((c,j)=>{
        const col=Array.isArray(color)?color[j]:color;
        return text(c,138+(j-(chars.length-1)/2)*spacing,y+(offsets[j]||0),size,font,col,outer?paper:col,outer?edge:1.4,angles[j]);
      }).join('');
      return line(true)+line(false);
    };
    let art;
    if(plain) art=text(names[i],138,60,45,sans,ink);
    else switch(i){
      case 0:
        art=`<path d="M31 73C66 52 122 89 163 73S215 80 255 55" stroke="#fff8df" stroke-width="7"/>
          <path d="M31 73C66 52 122 89 163 73S215 80 255 55" stroke="#be592c" stroke-width="3.8" stroke-dasharray="6 8"/>
          <circle cx="29" cy="74" r="5" fill="#ffc641" stroke="${ink}" stroke-width="2"/>
          <path d="m255 55 4-35 15 10-17 6" stroke="${ink}" stroke-width="3" fill="#ff7650"/>`+
          type(53,book,'#164e45',55,59,[-5,1,-3,3],[0,-2,2,-3])+star(18,21,.78);
        break;
      case 1:
        art=type(56,sans,['#2d3159','#2d3159','#a73b24','#a73b24'],58,62,[-6,3,-4,4],[3,-3,3,-2],11)+
          `<path d="M45 75Q101 82 195 72L218 69M207 64L220 69 211 78" stroke="#2f3b63" stroke-width="4"/>`+star(13,34,.7)+star(261,15,.85);
        break;
      case 2:
        art=type(48,sans,['#af3825','#af3825',ink,ink,'#af3825'],48,60,[-7,4,-4,1,9],[2,-3,2,-3,0],10)+
          `<path d="m8 15 10 9M5 34l9 1m10-29 3 10m213 54 6 10m4-15 12 5" stroke="#b33422" stroke-width="4.8"/>`;
        break;
      case 3:
        art=`<g transform="rotate(-3 138 44)"><rect x="6" y="16" width="264" height="62" rx="11" fill="#3e293a"/>
          <rect x="6" y="11" width="264" height="62" rx="11" fill="#ffe6a1" stroke="${ink}" stroke-width="3"/>
          <rect x="12" y="17" width="252" height="50" rx="7" stroke="#b97840" stroke-dasharray="5 5" stroke-width="2"/>
          <circle cx="36" cy="37" r="12" fill="#c2eae7" stroke="${ink}" stroke-width="4"/><path d="m44 47 10 11" stroke="${ink}" stroke-width="6"/>`+
          text(names[i],155,56,38,book,ink,ink,1.5)+'</g>';
        break;
      case 4:
        art=chars.map((c,j)=>`<g transform="translate(${43+j*63} ${[45,40,45,41][j]}) rotate(${[-6,3,-3,5][j]})">
          <rect x="-29" y="-28" width="58" height="62" rx="10" fill="${ink}"/>
          <rect x="-29" y="-32" width="58" height="60" rx="10" fill="${['#ffda61','#ffa5bd','#7fdfbf','#97ccff'][j]}" stroke="${ink}" stroke-width="3"/>
          ${text(c,0,14,43,sans,ink,ink,1)}</g>`).join('');
        break;
      case 5:
        art=`<path d="M22 71C80 92 79 52 97 70S213 77 254 51" stroke="#346683" stroke-width="3" stroke-dasharray="4 7"/>`+
          type(47,pen,'#293b6c',46,60,[-5,-3,3,-4,2],[0,-3,1,-2,3])+
          `<path d="m231 15 39-11-17 31-5-12Z" fill="#fff6db" stroke="#2c2950" stroke-width="2.5"/><path d="m246 22 24-18-19 23-5 5Z" fill="#ff9db7" stroke="#2c2950" stroke-width="2"/>`+star(16,17,.68);
    }
    return `<svg viewBox="0 0 276 88" aria-hidden="true" fill="none" stroke="none" style="stroke:none;fill:none;stroke-linecap:round;stroke-linejoin:round">${art}</svg>`;
  }
  const brand=document.querySelector('.brand');
  if(brand){
    const show=(i,plain)=>{
      brand.setAttribute('aria-label',names[i]);
      brand.innerHTML=word(i,plain);
    };
    show(0,false);
    window.addEventListener('message',e=>{
      const data=e.data;
      if(e.source===parent && data?.kind==='pick-title' && Number.isInteger(data.i) && names[data.i]) show(data.i,data.plain===true);
    });
    parent.postMessage({kind:'titles-ready'},'*');
    return;
  }
  const frame=document.querySelector('iframe'), plain=document.querySelector('#plain');
  const options=document.querySelector('#options'), current=document.querySelector('#current');
  let selected=Math.max(0,letters.indexOf(location.hash.slice(1,2).toUpperCase()));
  function send(){
    frame.contentWindow.postMessage({kind:'pick-title',i:selected,plain:plain.checked},'*');
  }
  function refresh(){
    current.textContent=letters[selected]+' · '+names[selected];
    [...options.children].forEach((button,i)=>{
      button.setAttribute('aria-pressed',i===selected);
      button.innerHTML='<b>'+letters[i]+'</b>'+word(i,plain.checked)+'<small>'+notes[i]+'</small>';
    });
    send();
  }
  names.forEach((name,i)=>{
    const btn=document.createElement('button');
    btn.setAttribute('aria-label',letters[i]+' '+name);
    btn.onclick=()=>{
      selected=i;
      refresh();
      try{history.replaceState(null,'','#'+letters[i])}catch{}
    };
    options.append(btn);
  });
  plain.onchange=refresh;
  window.addEventListener('message',e=>{
    if(e.source===frame.contentWindow && e.data?.kind==='titles-ready') send();
  });
  refresh();
  frame.src='index.html?preview=titles';
})();
