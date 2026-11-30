const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=__dirname;
const host='https://raw.githubusercontent.com/anyavibez/ImageHosting/main/Nyxoria2Shop/pearl-noir-v1/assets/';
const sections=['home','shop','rooms','clothing','accessories','avatar-poses','body','pets','cutouts','creator-only'];
let markup=fs.readFileSync(path.join(root,'source/original-home.html'),'utf8').split('<style')[0].trim();
markup=markup.replace(/\sstyle="[^"]*"/g,'');
markup=markup.replace('Anime Avatar Fashion Boutique','The Amethyst Atelier').replace('Your world. <em>Your style.</em>','A little mystery. <em>All your own.</em>');
markup=markup.replace('Your<br><em>Anime Era</em>','Enter your<br><em>Amethyst Era</em>');
for(const [a,b] of [['Celestial Gala','Rose Couture'],['Dreamy Twin Tails','Silver Reverie'],['Starlit Accessories','Lace &amp; Pearls'],['Celestial Couture','Amethyst Couture'],['The Celestial Edit','The Amethyst Edit'],['Celestial<br><em>Couture','Amethyst<br><em>Couture'],['A little lace. A little starlight. A world of your own.','Silver strands. Rose accents. A world made for your style.']])markup=markup.split(a).join(b);
const homeStart=markup.indexOf('class="anv-tab-panel anv-panel-home"');
const homeEnd=markup.indexOf('class="anv-tab-panel anv-panel-shop"');
let home=markup.slice(homeStart,homeEnd);
home=home.replace('<div class="anv-collection-grid">','<p class="anv-panel-intro">Explore romantic couture, silver strands and beautiful finishing touches. Choose a collection and make the look your own.</p><div class="anv-collection-grid">');
markup=markup.slice(0,homeStart)+home+markup.slice(homeEnd);
// Keep internal category controls; remove external shop/catalogue actions.
markup=markup.replace(/<div class="anv-link-box anv-cta">[\s\S]*?<\/div>/g,'');
markup=markup.replace(/<a\b[^>]*href="https:\/\/www\.imvu\.com\/shop\/web_search\.php[^"]*"[^>]*>[\s\S]*?<\/a>/g,'');
if(/https:\/\/www\.imvu\.com\/shop\/web_search\.php/.test(markup))throw Error('Catalogue link remains');

let css=fs.readFileSync(path.join(root,'source/amethyst.css'),'utf8');
for(const key of sections){css+='\n#anv-page-'+key+':checked ~ .anv-tab-panels > .anv-panel-'+key+'{display:block}\n#anv-page-'+key+':checked ~ .anv-tab-navigation > label[for="anv-page-'+key+'"]{background:linear-gradient(110deg,#c18af2,#efa8cb);border-color:#f7d2f0;color:#31183f;box-shadow:0 0 18px #bc81e52b;font-weight:bold}\n#anv-page-'+key+':focus-visible ~ .anv-tab-navigation > label[for="anv-page-'+key+'"]{outline:3px solid #ffe6f4;outline-offset:3px}\n';}
function select(s,key){return s.replace(/\schecked="checked"/g,'').replace('id="anv-page-'+key+'"','id="anv-page-'+key+'" checked="checked"');}
function preview(s,key){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nyxoria2 · Amethyst Rose · '+key+'</title><meta name="theme-color" content="#23142f"><style>html{background:#130d1c}body{margin:0;padding:28px 14px;background:radial-gradient(ellipse at top,#49315e,#130d1c 70%)}@media(max-width:700px){body{padding:0}}</style></head><body>'+s.replaceAll(host,'assets/')+'</body></html>';}
fs.mkdirSync(path.join(root,'previews'),{recursive:true});
const report={theme:'Amethyst Rose',sections:{},desktop:{width:1120,heroHeight:540,contentHeight:700},mobile:{heroHeight:500,contentHeight:1070},browserVerified:false};
const base=markup+'\n<style type="text/css">\n'+css+'\n</style>\n';
let depth=0;for(const m of markup.matchAll(/<\/?div\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(depth<0)throw Error('Unbalanced DIV');}if(depth!==0)throw Error('Unclosed DIV');
for(const key of sections){const code=select(base,key),file='nyxoria-'+(key==='shop'?'Furniture':key);if((code.match(/type="radio"/g)||[]).length!==10||(code.match(/checked="checked"/g)||[]).length!==1)throw Error('Invalid tabs');const ids=[...code.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);if(ids.length!==new Set(ids).size)throw Error('Duplicate IDs');for(const m of code.matchAll(/\bfor="([^"]+)"/g))if(!ids.includes(m[1]))throw Error('Missing label target');if(select(code,'home')!==select(base,'home'))throw Error('Edition mismatch');
const p=code.indexOf('class="anv-tab-panel anv-panel-'+key+'"');const hero=code.slice(p).match(/class="anv-hero-art" src="([^"]+)"/)[1];if(!hero.endsWith('glam-'+key+'-v2.png'))throw Error('Wrong hero '+key);
for(const ext of ['html','txt'])fs.writeFileSync(path.join(root,file+'.'+ext),code);
fs.writeFileSync(path.join(root,'previews',file+'.html'),preview(code,key).replaceAll('src="assets/','src="../assets/'));
report.sections[key]={file:file+'.html',hero,sha256:crypto.createHash('sha256').update(code).digest('hex')};}
fs.writeFileSync(path.join(root,'index.html'),preview(select(base,'home'),'Home'));
fs.writeFileSync(path.join(root,'validation.json'),JSON.stringify(report,null,2));
fs.writeFileSync(path.join(root,'README.txt'),'NYXORIA2 — AMETHYST ROSE\n\nOpen index.html to preview. Paste the complete matching nyxoria-*.txt into IMVU. Furniture is the Furniture category; all ten tabs, including Creator Note, remain.\n\nEvery category has the same shell width, hero height and content area height at each breakpoint. Colours: amethyst, rose, silver and deep violet. No JavaScript, external fonts or UI libraries.\n\nRebuild: node build.cjs. Live IMVU save filtering remains unverified.\n');
console.log('Built ten matching HTML/TXT editions with unique images, balanced markup and common sizing.');
