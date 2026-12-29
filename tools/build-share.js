/* 從 downloads/index.html 的 P、S 產生每個分類與每個產品的分享頁 p/<代號>/index.html。用法：node tools/build-share.js
   分享頁只有該分類或產品的內容，沒有分類選單，也沒有回下載總頁的連結。 */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const SITE='https://coffee-who.github.io/product-guide/';
const src=fs.readFileSync(path.join(root,'downloads/index.html'),'utf8');
const grab=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const {P,S}=new Function(grab('var P=[','var nav=')+';return {P,S}')();
const css=grab('<style>','</style>').slice(7);
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const by={};
P.forEach(p=>p.items.forEach(i=>{if(!i.s)throw Error('少了分享代號 s：'+i.t);(by[i.s]=by[i.s]||[]).push({...i,u:(i.dir||p.dir||p.id)+'/',brand:p.name})}));
/* 每個分類一頁 */
P.forEach(p=>{if(p.items.length<2&&by[p.id])return;by[p.id]=p.items.map(i=>({...i,u:(i.dir||p.dir||p.id)+'/'}));S[p.id]={t:p.name,d:p.desc,img:by[p.id][0].u+p.items[0].img}});
for(const [s,items] of Object.entries(by)){
 const one=items.length===1,m=S[s]||{t:items[0].t,d:items[0].d,img:items[0].u+items[0].img};
 if(!one&&!S[s])throw Error('兩筆以上要在 S 寫標題：'+s);
 const D='../../downloads/';
 const cards=items.map(i=>{const u=D+i.u;
  for(const f of [i.img,i.v,...i.a.map(a=>a[1])])if(f&&!fs.existsSync(path.join(root,'downloads',i.u,f)))throw Error('找不到檔案 '+i.u+f);
  return `<article class="c"><div class="m">${i.v?`<video controls playsinline preload="none" poster="${u+i.img}" src="${u+i.v}"></video>`:`<img src="${u+i.img}" alt="${esc(i.t)} 畫面">`}</div><div class="b"><span class="k">${esc(i.k)}</span>${one?'':`<h2>${esc(i.t)}</h2>`}<p>${esc(i.d)}</p><div class="a">${i.a.map((a,n)=>`<a${n?'':' class="p"'} href="${u+a[1]}"${a[2]?' download':' target="_blank" rel="noopener"'}>${esc(a[0])}</a>`).join('')}</div></div></article>`}).join('\n');
 const html=`<!DOCTYPE html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<!-- 由 tools/build-share.js 產生，請改 downloads/index.html 後重新執行 -->
<title>${esc(m.t)}｜實威國際</title>
<meta name="description" content="${esc(m.d)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="實威國際"><meta property="og:locale" content="zh_TW">
<meta property="og:title" content="${esc(m.t)}"><meta property="og:description" content="${esc(m.d)}">
<meta property="og:url" content="${SITE}p/${s}/"><meta property="og:image" content="${SITE}downloads/${m.img}">
<meta name="twitter:card" content="summary_large_image">
<style>${css}
main.w{padding-top:30px}.b h2{font-size:19px}.g{grid-template-columns:repeat(2,minmax(0,1fr))}
.one{grid-template-columns:1fr}
@media(min-width:861px){.one .c{flex-direction:row}.one .m{flex:0 0 58%}.one .b{padding:28px;justify-content:center}.one .b p{font-size:17px}.one .a{margin-top:0}}
@media(max-width:860px){.g{grid-template-columns:1fr}}
</style></head><body>
<header><div class="w"><h1>${esc(m.t)}</h1><a class="logo" href="https://www.swtcim.com"><img src="${D}logo.webp" alt="實威國際 SolidWizard"></a></div></header>
<main class="w"><div class="g${one?' one':''}">
${cards}
</div></main>
<footer><div class="w">實威國際　<a href="https://www.swtcim.com">www.SWTCIM.com</a></div></footer>
</body></html>
`;
 const d=path.join(root,'p',s);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'index.html'),html);
 console.log(`${SITE}p/${s}/`,items.length);
}
