const fs=require('fs'),path=require('path'),crypto=require('crypto');
const base=path.resolve(__dirname,'../..'),out=path.resolve(__dirname,'..');
const host='https://raw.githubusercontent.com/anyavibez/ImageHosting/main/Nyxoria2Shop/pearl-noir-v1/assets/';
const sections=['home','shop','rooms','clothing','accessories','avatar-poses','body','pets','cutouts','creator-only'];
const heroMap={"boutique-hero":"home","home-hero":"shop","rooms-hero":"rooms","clothing-hero":"clothing","accessories-hero":"accessories","poses-hero":"avatar-poses","body-hero":"body","pets-hero":"pets","cutouts-hero":"cutouts","creator-hero":"creator-only","collection-gala":"clothing","collection-twintails":"body","collection-starlit":"accessories","arrival-lunar-dress":"clothing","arrival-frill-dress":"home","arrival-cape-set":"rooms","arrival-rose-braids":"body","arrival-orbit-bow":"accessories","atelier-banner":"home"};
const source=fs.readFileSync(path.join(out,'source/template.html'),'utf8');
let code=source.replace(/AnivelleShop/g,'Nyxoria2').replace(/Anivelle Studio/g,'Nyxoria2').replace(/AnivelleStudio/g,'Nyxoria2').replace(/anivellestudio/g,'Nyxoria2');
code=code.replace(/https:\/\/raw.githubusercontent.com\/anyavibez\/ImageHosting\/main\/Nyxoria2\/celestial-v1\/assets\/([a-z-]+)\.(webp|png)/g,(_,n)=>host+(heroMap[n]?'glam-'+heroMap[n]+'-v2.png':n.includes('cursor')?n+'.png':n==='celestial-silk'?'pearl-noir-hero.png':/starlit|orbit|accessories/.test(n)?'ribbon-details.png':/gala|dress|cape|clothing/.test(n)?'rose-couture.png':'pearl-noir-hero.png'));
for(const [a,b] of [['Celestial Boutique','Pearl Noir Boutique'],['Your<br><em>Anime Era','Your<br><em>Noir Romance'],['The Celestial Edit','The Pearl Noir Edit'],['Celestial Gala','Rose Couture'],['Dreamy Twin Tails','Silver Reverie'],['Starlit Accessories','Ribbon & Pearl'],['Celestial Couture','Pearl Noir Couture'],['Celestial','Pearl Noir'],['celestial fashion atelier','pearl noir fashion atelier'],['Lavender couture dress','Pearl rose couture illustration'],['Golden star bow','Black satin ribbon and pearl jewelry'],['Lunar Dress','Rose Couture'],['Silk Cape Set','Lace Reverie'],['Rose Braids','Silver Reverie'],['Orbit Bow','Ribbon Jewel'],['Anime Avatar Fashion Boutique','Pearl Noir · Anime Atelier'],['Your world. <em>Your style.</em>','Soft lace. <em>Dark romance.</em>']])code=code.split(a).join(b);
// Use a neutral creator note rather than transferring another creator's personal item restriction.
code=code.replace(/(<div class="anv-tab-panel anv-panel-creator-only"[^>]*>)[\s\S]*?(?=<\/div><div class="anv-section anv-moodboard")/,'$1<div class="anv-section"><div class="anv-section-head"><span class="anv-eyebrow">From the atelier</span><h2>A note from Nyxoria2</h2></div><p class="anv-panel-intro">Welcome to a world of pearl light, black ribbons and a little romance. Browse each collection and check the individual IMVU listing for its details and permissions.</p><div class="anv-warning"><h3>Creator previews</h3><p>Items marked creator only or not for sale are personal previews. Please read the product description before purchasing.</p></div></div></div>');

// Keep the neutral Creator Note and give it its own category illustration.
code=code.replace(/(<div class="anv-tab-panel anv-panel-creator-only"[^>]*>)/,'$1<div class="anv-hero"><img class="anv-hero-art" src="'+host+'glam-creator-only-v2.png" width="1536" height="1024" alt="Nyxoria2 adult anime designer in a pearl and blush fashion atelier"><div class="anv-hero-copy"><h1>Inside<br><em>The Atelier</em></h1><p class="anv-hero-sub">A little inspiration from Nyxoria2.</p><div class="anv-hero-divider"><span>&#10022;</span></div></div></div>');

code=code.replace('Every product, texture, mesh, banner, artwork and written text in this shop is an original creation of Nyxoria2.','Please respect the original products, textures, meshes, artwork and written content in this shop.');
code+='\n<style type="text/css">\n'+fs.readFileSync(path.join(out,'source/pearl-noir.css'),'utf8')+'\n</style>\n';
const effects=fs.readFileSync(path.join(out,'source/interaction-effects.css'),'utf8').replaceAll('https://raw.githubusercontent.com/anyavibez/ImageHosting/main/AnivelleShop/celestial-v1/assets/',host);
code+='\n<style type="text/css">'+effects+'</style>\n';
const sparks='<span class="anv-hover-sparks" aria-hidden="true">'+Array.from({length:6},()=>'<i>&#10022;</i>').join('')+'</span>';
code=code.replace(/(<(?:label|div)\b[^>]*class="(?:anv-collection|anv-spotlight|anv-art-frame)"[^>]*>)/g,'$1'+sparks);
function select(s,key){return s.replace(/\schecked="checked"/g,'').replace('id="anv-page-'+key+'"','id="anv-page-'+key+'" checked="checked"');}
function wrapper(s,title){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#251c29"><title>Nyxoria2 · '+title+'</title><style>html{background:#211923}body{margin:0;padding:24px 12px;background:radial-gradient(ellipse at top,#674150,#211923 70%)}@media(max-width:650px){body{padding:0}}</style></head><body>'+s+'</body></html>';}
for(const d of ['imvu-pages/previews','single-file','common'])fs.mkdirSync(path.join(out,d),{recursive:true});
const report={brand:'Nyxoria2',theme:'Pearl Noir',sections:{},live_imvu_save_verified:false};
const normalize=s=>select(s,'home');
for(const key of sections){const s=select(code,key);const ids=Array.from(s.matchAll(/\bid="([^"]+)"/g),m=>m[1]);if(ids.length!==new Set(ids).size)throw Error('Duplicate IDs');if((s.match(/type="radio"/g)||[]).length!==10||(s.match(/checked="checked"/g)||[]).length!==1)throw Error('Invalid tabs');for(const m of s.matchAll(/\bfor="([^"]+)"/g))if(!ids.includes(m[1]))throw Error('Missing label target');if(/anivelle/i.test(s)||/<script/i.test(s))throw Error('Old brand/script remains');if(normalize(s)!==normalize(code))throw Error('Edition mismatch');
for(const ext of ['html','txt'])fs.writeFileSync(path.join(out,'imvu-pages','nyxoria2-'+key+'.'+ext),s);
const local=s.replaceAll(host,'../../assets/');fs.writeFileSync(path.join(out,'imvu-pages/previews','nyxoria2-'+key+'.html'),wrapper(local,key));report.sections[key]={initial_tab:key,sha256:crypto.createHash('sha256').update(s).digest('hex')};}
const home=select(code,'home');fs.writeFileSync(path.join(out,'index.html'),wrapper(home.replaceAll(host,'assets/'),'Pearl Noir Atelier'));
for(const ext of ['html','txt']){fs.writeFileSync(path.join(out,'single-file','nyxoria2-imvu-tabs.'+ext),home);fs.writeFileSync(path.join(out,'common','nyxoria2-common.'+ext),home);}
const assets=Array.from(new Set(Array.from(code.matchAll(/https:\/\/raw[^\s"')]+/g),m=>m[0])));for(const url of assets){const f=path.join(out,'assets',url.split('/').pop());if(!fs.existsSync(f))throw Error('Missing '+f);}

// Verify that every category has a distinct hero and balanced markup.
report.page_heroes={};
for(const key of sections){
 const start=code.indexOf('class="anv-tab-panel anv-panel-'+key+'"');
 const m=start<0?null:code.slice(start).match(/<img class="anv-hero-art" src="([^"]+)"/);
 const expected=host+'glam-'+key+'-v2.png';
 if(!m||m[1]!==expected)throw Error('Incorrect category hero: '+key);
 report.page_heroes[key]=m[1];
}
if(new Set(Object.values(report.page_heroes)).size!==sections.length)throw Error('Category images must be unique');
const markup=code.split('<style')[0];let depth=0;
for(const m of markup.matchAll(/<\/?div\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(depth<0)throw Error('Extra closing DIV');}
if(depth!==0)throw Error('Unclosed DIV');
report.unique_category_heroes=sections.length;

report.asset_urls=assets;fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify(report,null,2));
console.log('Validated ten editions, initial tabs, matching labels, unique IDs, new branding and '+assets.length+' local assets.');
