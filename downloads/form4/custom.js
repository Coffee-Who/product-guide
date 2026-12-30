/* 自選內容產生器：讀同資料夾的 Formlabs-Form4-guide.html，移除沒勾的主題與素材，產生新的單一 HTML。
   選單取自導覽檔的 TOPICS，新增主題會自動出現。導覽檔的程式若改寫，rep() 找不到對應文字會直接報錯，不會產生壞檔。 */
function buildGuide(src,pick,vs){
  function rep(s,a,b){if(s.indexOf(a)<0)throw Error('導覽檔格式已變更，找不到：'+a.slice(0,50));return s.split(a).join(b)}
  var has=function(t){return pick.indexOf(t)>=0},home=has('start');
  var cut=src.lastIndexOf('<script>'),html=src.slice(0,cut),js=src.slice(cut);
  var topics=readTopics(src).map(function(g){return [g[0],g[1].filter(function(t){return has(t[0])})]}).filter(function(g){return g[1].length});
  var first=[].concat.apply([],topics.map(function(g){return g[1]})).filter(function(t){return t[0]!=='start'})[0];
  if(!first)throw Error('請至少勾選一個首頁以外的主題');first=first[0];
  /* 移除沒勾的頁面 */
  var end=html.lastIndexOf('</main>'),mark='<section class="topic" data-t="',p=html.indexOf(mark),keep=html.slice(0,p);
  /* f4xSrc 內嵌頁也有 </main>，所以只看第一個 f4xSrc 之前 */
  var x=html.indexOf('<script type="text/plain" id="f4xSrc">');if(x<0)throw Error('導覽檔格式已變更，找不到 f4xSrc');
  end=html.lastIndexOf('</main>',x);
  while(p>=0&&p<end){var n=html.indexOf(mark,p+10);if(n<0||n>end)n=end;var id=html.slice(p+mark.length,html.indexOf('"',p+mark.length));if(has(id))keep+=html.slice(p,n);p=n}
  keep+=html.slice(end,x);
  if(has('f4x'))keep+=html.slice(x);
  html=keep.replace(/<meta name="claude:search"[^>]*>\n?/,'');
  if(!has('f4x'))html=html.replace('點卡片，看機器示範。','');
  if(has('mats')&&!has('matcmp'))html=html.replace('，按「＋ 比較」加入比較，最多 4 種','').replace('</head>','<style>.madd{display:none!important}</style></head>');
  if(!home)html=rep(html,'class="rail-head" data-goto="start"','class="rail-head" data-goto="'+first+'"');
  /* 選單、頁碼、簡報 */
  js=js.replace(/var TOPICS=\[.*\];\n/,function(){return 'var TOPICS='+JSON.stringify(topics)+';\n'});
  js=rep(js,'function $(id){return document.getElementById(id)}',"var _nd=document.implementation.createHTMLDocument('');function $(id){return document.getElementById(id)||_nd.createElement('div')}");
  js=rep(js,"go('form4')","go('"+first+"')");
  js=rep(js,"cur==='start'?'form4':cur","cur==='start'?'"+first+"':cur");
  if(!home){
    js=rep(js,"var h='',n=-1;","var h='',n=0;");
    js=rep(js,"String(i).padStart(2,'0')+' / '+(ORDER.length-1)","String(i+1).padStart(2,'0')+' / '+ORDER.length");
    js=rep(js,"(i/(ORDER.length-1)*100)","((i+1)/ORDER.length*100)");
    js=rep(js,"(i>1?'<button type=\"button\" data-goto=\"start\">","(false?'<button type=\"button\" data-goto=\"start\">");
    js=rep(js,"i+' / '+(ORDER.length-1)","(i+1)+' / '+ORDER.length");
    js=rep(js,"if(n<1){","if(n<0){");
    js=rep(js,"go('start')","go('"+first+"')");
    js=rep(js,"var cur='start'","var cur='"+first+"'");
  }
  /* 列印時間圖表的對照對象 */
  var tk={f4times:[],f4ltimes:[]};
  js=js.replace(/tRender\('(f4l?times)',(\[[^\]]*\]),(\[\[.*?\]\])\);/g,function(m,id,L,D){
    L=JSON.parse(L.replace(/'/g,'"'));D=JSON.parse(D.replace(/'/g,'"'));tk[id]=D.map(function(r){return r[0]});
    var on=L.map(function(l,i){return i===0||(/^Form 3/.test(l)?vs.f3:/FDM/.test(l)?vs.fdm:vs.sla)});
    L=L.filter(function(l,i){return on[i]});D=D.map(function(r){return r.slice(0,3).concat(r.slice(3).filter(function(v,i){return on[i]}))});
    return "tRender('"+id+"',"+JSON.stringify(L)+','+JSON.stringify(D)+');'});
  if(!tk.f4times.length||!tk.f4ltimes.length)throw Error('導覽檔格式已變更，找不到列印時間資料');
  if(!vs.f3&&!has('f3cmp')){
    js=rep(js,"['加注快 5–10 倍','可選 5 L 供料']","['自動加注','可選 5 L 供料']");
    js=rep(js,'1 L 樹脂匣，加注比 Form 3 快 5–10 倍；','1 L 樹脂匣自動加注；');
    js=rep(js,'樹脂匣加注快 5–10 倍，可選','可選');
  }
  /* 拿掉連到已移除主題的按鈕 */
  js=rep(js,"var cur='"+(home?'start':first)+"';","document.querySelectorAll('[data-goto]').forEach(function(b){if(!ORDER.some(function(t){return t[0]===b.dataset.goto}))b.remove()});"+
    "if(!document.querySelector('.hx-hot'))document.querySelectorAll('.hx-hint').forEach(function(b){b.remove()});"+
    (has('f4x')?'':"document.querySelectorAll('.btn[data-3d],.hwk .go3').forEach(function(b){b.remove()});document.querySelectorAll('.hwk[data-3d]').forEach(function(b){['data-3d','data-part','role','tabindex'].forEach(function(a){b.removeAttribute(a)})});")+
    "var cur='"+(home?'start':first)+"';");
  /* 素材：只留用得到的 */
  var a=js.indexOf('var MEDIA={'),b=js.indexOf('};',a);if(a<0)throw Error('導覽檔格式已變更，找不到 MEDIA');
  var M=JSON.parse(js.slice(a+10,b+1)),N={},body=html.slice(0,has('f4x')?html.indexOf('id="f4xSrc"'):undefined),used={logo_sw:1,u_f4l:1};
  body.replace(/data-[mv]="(\w+)"/g,function(m,k){used[k]=1});
  if(has('form4'))tk.f4times.forEach(function(k){used[k]=1});
  if(has('form4l'))tk.f4ltimes.forEach(function(k){used[k]=1});
  var all={};src.slice(0,x).replace(/data-[mv]="(\w+)"/g,function(m,k){all[k]=1});tk.f4times.concat(tk.f4ltimes).forEach(function(k){all[k]=1});
  Object.keys(M).forEach(function(k){
    var on=used[k]||(/^m_/.test(k)?has('mats')||has('matcmp'):/^hw_/.test(k)?has('form4')||has('form4l'):/^[csrd]_/.test(k)?has('cases'):/^ap_/.test(k)?has('apps'):!all[k]);
    if(on)N[k]=M[k]});
  return html+js.slice(0,a+10)+JSON.stringify(N)+js.slice(b+1);
}
function readTopics(src){var m=src.match(/var TOPICS=(\[.*\]);\n/);if(!m)throw Error('導覽檔格式已變更，找不到選單');return JSON.parse(m[1].replace(/'/g,'"'))}

(function(){
var $=function(i){return document.getElementById(i)},NAME='Formlabs-Form4-custom',src='',T=[],timer;
var VS=[['f3','Form 3 系列'],['fdm','FDM'],['sla','其他 SLA']];
function box(n,v,t,no){return '<label><input type="checkbox" name="'+n+'" value="'+v+'" checked>'+(no==null?'':'<i>'+no+'</i>')+t+'</label>'}
function vals(n){return [].map.call(document.querySelectorAll('input[name='+n+']:checked'),function(i){return i.value})}
function say(t,e){$('msg').textContent=t;$('msg').className=e?'e':''}
function make(){var v=vals('vs'),o={};VS.forEach(function(x){o[x[0]]=v.indexOf(x[0])>=0});return new Blob([buildGuide(src,vals('t'),o)],{type:'text/html;charset=utf-8'})}
function mb(b){return (b.size/1048576).toFixed(1)+' MB'}
function update(){
  var p=vals('t'),i=0,v=vals('vs');$('out').innerHTML='';
  T.forEach(function(g){g[1].forEach(function(t){if(p.indexOf(t[0])<0)return;var l=document.createElement('li'),s=document.createElement('span');s.textContent=t[0]==='start'?'⌂':String(++i).padStart(2,'0');l.append(s,t[1]);$('out').append(l)})});
  $('cnt').textContent='檔案會有 '+p.length+' 個主題';
  /* 沒選 Form 4、Form 4L 就沒有列印時間圖表 */
  document.querySelectorAll('input[name=vs]').forEach(function(c){c.disabled=p.indexOf('form4')<0&&p.indexOf('form4l')<0});
  ['dl','zip','pre'].forEach(function(b){$(b).disabled=!i});
  clearTimeout(timer);if(!i){say('請至少勾選一個首頁以外的主題。');return}
  say('計算檔案大小…');timer=setTimeout(function(){try{say('HTML 約 '+mb(make()))}catch(e){fail(e)}},250)}
function fail(e){say(e.message,1);['dl','zip','pre'].forEach(function(b){$(b).disabled=true})}
function save(b,n){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},60000);say('已下載 '+n+'（'+mb(b)+'）')}
function crc(u){var c=-1,t=[],i,j,k;for(i=0;i<256;i++){k=i;for(j=0;j<8;j++)k=k&1?k>>>1^0xEDB88320:k>>>1;t[i]=k}for(i=0;i<u.length;i++)c=c>>>8^t[(c^u[i])&255];return (c^-1)>>>0}
async function toZip(blob,name){
  var u=new Uint8Array(await blob.arrayBuffer()),d=new Uint8Array(await new Response(blob.stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  var f=new TextEncoder().encode(name),n=new Date(),tm=n.getHours()<<11|n.getMinutes()<<5|n.getSeconds()>>1,dt=(n.getFullYear()-1980)<<9|(n.getMonth()+1)<<5|n.getDate(),c=crc(u);
  function head(w){var a=[];w.forEach(function(x){for(var i=0;i<x[1];i++)a.push(x[0]>>>8*i&255)});return new Uint8Array(a)}
  var com=[[20,2],[0,2],[8,2],[tm,2],[dt,2],[c,4],[d.length,4],[u.length,4],[f.length,2],[0,2]];
  var L=head([[0x04034b50,4]].concat(com)),C=head([[0x02014b50,4],[20,2]].concat(com,[[0,2],[0,2],[0,2],[0,4],[0,4]]));
  var E=head([[0x06054b50,4],[0,2],[0,2],[1,2],[1,2],[C.length+f.length,4],[L.length+f.length+d.length,4],[0,2]]);
  return new Blob([L,f,d,C,f,E],{type:'application/zip'})}
$('dl').onclick=function(){try{save(make(),NAME+'.html')}catch(e){fail(e)}};
$('zip').onclick=async function(){say('壓縮中…');try{save(await toZip(make(),NAME+'.html'),NAME+'.zip')}catch(e){fail(e)}};
$('pre').onclick=function(){try{var u=URL.createObjectURL(make());if(!window.open(u,'_blank'))say('瀏覽器擋住了新視窗，請允許彈出視窗後再試。',1)}catch(e){fail(e)}};
$('all').onclick=function(){set(true)};$('none').onclick=function(){set(false)};
function set(v){document.querySelectorAll('input[name=t]').forEach(function(c){c.checked=v});if(src)update()}
$('list').onchange=update;
fetch('Formlabs-Form4-guide.html').then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(s){
  src=s;T=readTopics(s);var n=0;
  $('list').innerHTML=T.map(function(g){return '<fieldset><legend>'+(g[0]||'封面')+'</legend>'+g[1].map(function(t){return box('t',t[0],t[1],t[0]==='start'?'⌂':String(++n).padStart(2,'0'))}).join('')+'</fieldset>'}).join('')+
   '<fieldset><legend>列印時間圖表要對照誰</legend>'+VS.map(function(v){return box('vs',v[0],v[1])}).join('')+'</fieldset>';
  update()}).catch(function(e){fail(e&&e.message&&/導覽檔/.test(e.message)?e:Error('導覽內容讀取失敗，請重新整理頁面。'))});
})();
