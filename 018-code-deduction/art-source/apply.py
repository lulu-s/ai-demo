# 从主页面 index.html 生成月亮果园皮肤 moon.html。改过 index.html 后要重新运行。
import re,os,base64,colorsys,shutil
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';S=P+'art-source/'
rd=lambda f:open(S+f,encoding='utf8').read().rstrip('\n')
t=open(P+'index.html',encoding='utf8').read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(a[:80],t.count(a));t=t.replace(a,b)
def cut(a,b,new,after=0):
    global t
    i=t.index(a,after);j=t.index(b,i);t=t[:i]+new+t[j:]
fix=lambda s:re.sub(r'(\d*\.\d*?[1-9])0+(?=\D)',r'\1',re.sub(r'(\d+)\.0+(?=\D)',r'\1',s))
# --- 图标 ---
icons,symbols=rd('icons.svg'),rd('symbols.svg')
symbols,moonface=symbols.rsplit('\n',1);icons+='\n'+fix(moonface)
r('<svg width="0" height="0" style="display:none" xmlns="http://www.w3.org/2000/svg"><defs>','<svg width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>\n'+icons)
for i in 'abc': t=re.sub(r'<filter id="line-'+i+'">.*?</filter>\n','',t)
for m in re.findall(r'<symbol id="([\w-]+)".*?</symbol>',symbols,re.S):
    new=re.search(r'<symbol id="'+m+r'".*?</symbol>',symbols,re.S).group(0)
    old=re.search(r'<symbol id="'+m+r'".*?</symbol>',t,re.S).group(0)
    t=t.replace(old,fix(new))
for dead in ['hedgerow','breeze']: t=re.sub(r'<symbol id="'+dead+r'".*?</symbol>\n','',t,flags=re.S)
# 其余小图：平涂改成同一套渐变，黑描边改成柔和的紫褐。
def paint(m):
    h=m.group(1).lower()
    if len(h)==3:h=''.join(c*2 for c in h)
    R,G,B=[int(h[i:i+2],16)/255 for i in (0,2,4)];H,L,Sx=colorsys.rgb_to_hls(R,G,B);H*=360
    if L<.3:return 'fill="#4a3f63"'
    if L>.94 or (L>.86 and Sx<.35):n='cream'
    elif H<22 or H>=350:n='coral'
    elif H<37:n='orange' if L>.55 else 'wood'
    elif H<62:n='gold' if L<.86 else 'cream'
    elif H<115:n='leaf'
    elif H<178:n='mint'
    elif H<232:n='sky'
    elif H<290:n='violet'
    else:n='rose'
    return 'fill="url(#g-%s)"'%n
DARK=re.compile(r'(stroke|fill)="#(?:39283a|372639|392a42|392c40|273749|335978|2f2638|583029)"')
def soften(s):
    s=re.sub(r'fill="#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})"(?! stroke="none" text)',paint,s)
    return DARK.sub(lambda m:m.group(1)+'="#7b5f86"',s)
for m in ['progress-devices','duel-pencils','duel-lock','duel-cup','duel-watch','check','pencil']:
    old=re.search(r'<symbol id="'+m+r'".*?</symbol>',t,re.S).group(0);new=soften(old)
    if m.startswith('duel'):new=new.replace('stroke="#7b5f86"','stroke="#7b5f86" stroke-width="1.1"',1)
    t=t.replace(old,new)
for a,b in [('function noteArt(kind){','function ticket('),('function paperModePicture(value){','function arenaNote(')]:
    i=t.index(a);j=t.index(b,i);seg=t[i:j]
    keep=re.sub(r'<text [^>]*>',lambda m:m.group(0).replace('fill="#','fill="@'),seg)
    t=t[:i]+soften(keep).replace('fill="@','fill="#')+t[j:]
r("const colors=['#ffb954','#84c6f3','#fd9db7','#8fd9b3'];","const colors=['url(#g-gold)','url(#g-sky)','url(#g-rose)','url(#g-mint)'];")
# --- 页面 ---
i=t.index('<svg id="sky"');j=t.index('</div></div>\n<div id="viewport"',i);t=t[:i]+t[j+6:]
cut('<svg viewBox="0 0 400 159" aria-hidden="true">','\n</div></div></div>\n<div id="mist"',fix(rd('garden.svg')))
r('<div id="mist" aria-hidden="true"><svg><use href="#breeze"/></svg><svg><use href="#breeze"/></svg></div>','<div id="mist" aria-hidden="true"></div>')
cut('<svg viewBox="0 0 160 56"','<span>开始答题',rd('start.svg'))
cut('<svg viewBox="0 0 66 72">','\n</button>\n</section>',rd('compass.svg'))
cut('<svg viewBox="0 0 60 60"','\n <b id="count">',rd('tally1.svg'))
cut('<svg viewBox="0 0 42 42"','<b id="points">',rd('tally2.svg'))
cut('<svg viewBox="0 0 276 88"','\n</h1>',rd('brand.svg'))
cut('<svg viewBox="0 0 80 86"','\n</button>\n<div class="question-nav">',rd('satchel.svg'))
# --- 地图脚本 ---
cut("const paints=[","// Sample each cubic in arc length.","const paints=['#ffd98a','#ffb3c8','#9be0c0','#9ccdf5','#ffb39c','#ffe39a','#c9b7f7','#9fdcc6','#ffc0d4','#a6d1fb'];\n")
r(" return {cuts,slice,hi,lo,left,right}",""" // 单块石阶：两端各让出一点缝隙，宽度可调，用来画内圈高光。
 function plate(i,half){
  const a=[],b=[],trim=half<32?3:1;
  for(let j=i*14+trim;j<=(i+1)*14-trim;j++){const c=cuts[j];a.push((c.x+c.nx*half).toFixed(1)+' '+(c.y+c.ny*half).toFixed(1));b.unshift((c.x-c.nx*half).toFixed(1)+' '+(c.y-c.ny*half).toFixed(1))}
  return 'M'+a.concat(b).join('L')+'Z'
 }
 return {cuts,slice,plate,hi,lo,left,right}""")
r(" return {x,y,a:edge(1),b:edge(-1)}"," return {x,y,nx:Math.sin(angle),ny:-Math.cos(angle),a:edge(1),b:edge(-1)}")
cut("const scenic=[","function blend(","""const scenic=[
 ['meadow','#1a1260','#4a1052',9],
 ['sea','#141158','#451458',9],
 ['forest','#241058','#4a1a48',14],
 ['snow','#0f1254','#2c2a86',22],
 ['spring','#1f1262','#35176e',18],
 ['cosmos','#0e0c42','#421052',30]
];
""")
cut("function blend(","// Keep the star count legible",rd('paint.js')+'\n'+rd('scenery.js')+'\n')
cut("const medals=[null,","function setHeight()","""const medals=[null,
 {face:'url(#t-one)',ink:'#4f0f2c',side:'#7a2148'},
 {face:'url(#t-two)',ink:'#2b2270',side:'#4a3fa0'},
 {face:'url(#t-three)',ink:'#6b2f14',side:'#a8552a'}
];
"""+fix(rd('tiles.js'))+'\n')
r("function openTile(e){\n","function openTile(e){\n if(reveal)return;\n")
r(" home.inert=true;rim.hidden=false;"," home.inert=true;home.style.pointerEvents='none';rim.hidden=false;")
r("$('#home').inert=false\n}","$('#home').inert=false;$('#home').style.pointerEvents=''\n}")
# --- 皮肤标记 ---
r("var here='classic'","var here='moon'");r('<meta name="theme-color" content="#aacff7">','<meta name="theme-color" content="#1a1260">')
r("document.body.dataset.land=scenic[theme][0];","document.body.dataset.land=scenic[theme][0];dressView(theme);")
r(";border:1px solid #392a40;border-radius:'",";border-radius:'")
# --- 旅伴 ---
cut("const hats=[","function makeBuddy(",fix(rd('buddy.js'))+'\n')
r("+icon(player.badge)+","+badgeArt(player.badge)+");r("button(list,'badge-choice',icon(pic)","button(list,'badge-choice',badgeArt(pic)")
r("$('#map-avatar').innerHTML=icon(player.badge)","$('#map-avatar').innerHTML=badgeArt(player.badge)")
i=t.index("const stickers=[");j=t.index("const sticker=document");seg=t[i:j];seg=soften(seg).replace('stroke="#4b7a45"','stroke="#5c9a63"').replace('stroke-width="1.8"/>','stroke="#a5563a" stroke-width="1.5"/>').replace('stroke-width="1.6"/>','stroke="#c9707a" stroke-width="1.4"/>');t=t[:i]+seg+t[j:]
t=re.sub(r"(?m)^\.map-star,\.star-flash\{.*\n\.star-flash\{.*\n@keyframes star-lift\{\n(?: .*\n)+\}\n@keyframes star-flash\{\n(?: .*\n)+\}\n","",t)
t=re.sub(r"(?m)^\.treasure-glint.*\n","",t)
# --- 样式 ---
r("--ink:#1f2025","--ink:#463c62");r('--pen:"Kaiti SC","STKaiti","Songti SC",serif','--pen:"Xiaowei","Songti SC","STSong","Noto Serif SC",serif')
r('--serif:"Times New Roman",Georgia,serif','--serif:"PathDigits","Times New Roman",Georgia,serif');r('--heavy:"Arial Black","Avenir Next",Arial,sans-serif','--heavy:"PathDigits","Avenir Next",Arial,sans-serif')
r("--line:1.8px solid var(--ink)","--line:1px solid #8b729a59")
for pre in ['#hills','#field','#ground','#sky','#sky use','#sky use:nth-child(even)','#flowers use','.horizon','.region .horizon','.region.meadow','.tide','.tide:nth-child(even)','.flock','.flock path','.flock path+path',' .meadow-art',' .airship',' .wind-kite',' .hedge',' .hedge.east',' #field']:
    t=re.sub(r'(?m)^'+re.escape(pre)+r'[^\n{]*\{[^\n]*\}\n','',t)
r("</style>",fix(rd('beauty.css'))+"\n</style>\n<style id=\"faces\">@font-face{font-family:Xiaowei;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,"+base64.b64encode(open(S+'xw.woff2','rb').read()).decode()+") format('woff2')}@font-face{font-family:PathDigits;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,"+base64.b64encode(open(S+'mc.woff2','rb').read()).decode()+") format('woff2')}</style>")
t=re.sub(r"(?m)^/\* 手绘线条每秒.*\n\.lively \.brand svg.*\n@keyframes redraw.*\n","",t)
open(P+'moon.html','w',encoding='utf8').write(t);print(len(t))
