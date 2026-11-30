const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=__dirname,host='https://raw.githubusercontent.com/anyavibez/ImageHosting/main/Nyxoria2Shop/pearl-noir-v1/assets/';
const sections=['home','shop','rooms','clothing','accessories','avatar-poses','body','pets','cutouts','creator-only'];
let markup=fs.readFileSync(path.join(root,'source/pasted-theme.html'),'utf8').split('<style')[0].trim();
markup=markup.replaceAll('glam-ome-v2.png','glam-home-v2.png');
markup=markup.replace(/<!--[\s\S]*?-->/,'<!-- CSS-only tabs and three-question accordion, with visible-content fallback when controls are removed. No JavaScript. -->');
function block(s,needle){let start=s.indexOf(needle),depth=0;if(start<0)throw Error('Missing '+needle);for(const m of s.slice(start).matchAll(/<\/?div\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(depth===0)return {start,end:start+m.index+m[0].length,text:s.slice(start,start+m.index+m[0].length)};}throw Error('Unclosed block');}
// Keep the supplied content and accordion. Use six complete Creator Note cards.
const note=block(markup,'<div class="anv-section anv-note">');
const extra='<div class="anv-spotlight"><h3>Your Signature Style</h3><p>Start with a silhouette you love, then add a hairstyle, pose and small details that feel like you. Let your avatar tell your own story.</p></div><div class="anv-spotlight"><h3>Care for the Creations</h3><p>Please read each item’s listing and permissions before buying, editing or deriving. If anything is unclear, ask Nyxoria2 before using the work.</p></div>';
const lastClose=note.text.lastIndexOf('</div></div>');if(lastClose<0)throw Error('Creator card grid not found');
const updated=note.text.slice(0,lastClose)+extra+note.text.slice(lastClose);
markup=markup.slice(0,note.start)+updated+markup.slice(note.end);
// Keep only three concise shopping questions; remove the marketing perk strip.
const perks=block(markup,'<div class="anv-perks">');markup=markup.slice(0,perks.start)+markup.slice(perks.end);
for(let i=3;i<8;i++){
 const anchor=markup.indexOf('id="anv-qa-'+i+'"');
 if(anchor<0)throw Error('Missing FAQ '+i);
 const start=markup.lastIndexOf('<div class="anv-qa-item">',anchor);
 // The repeated class needs the occurrence at this specific start, not the first item.
 let depth=0,end=-1;for(const m of markup.slice(start).matchAll(/<\/?div\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(depth===0){end=start+m.index+m[0].length;break;}}
 if(end<0)throw Error('Unclosed FAQ');markup=markup.slice(0,start)+markup.slice(end);
}
const answers=['Open the item on IMVU, preview it, then use the product page to purchase.','Preview the item on your avatar or in your room before buying. Message Nyxoria2 if you notice a fit issue.','Message Nyxoria2 on IMVU with your idea, references and preferred style.'];
for(let i=0;i<3;i++){
 const start=markup.indexOf('id="anv-qa-'+i+'"'),answer=markup.indexOf('<div class="anv-qa-a">',start),end=markup.indexOf('</p>',answer);
 const p=markup.indexOf('<p>',answer);markup=markup.slice(0,p+3)+answers[i]+markup.slice(end);
}
markup=markup.replace(/Open this collection(?:\s*(?:&#8594;|&rarr;|→))?/g,'View collection');

// Remove the repeated marquee; retain the supplied header.
const marquee=block(markup,'<div class="anv-marquee">');markup=markup.slice(0,marquee.start)+markup.slice(marquee.end);
const aurora=block(markup,'<div class="anv-aurora"');markup=markup.slice(0,aurora.start)+markup.slice(aurora.end);
markup=markup.replace(/<label (id="anv-tab-label-[^"]+"[^>]*)><i>[\s\S]*?<\/i><span>([\s\S]*?)<\/span><\/label>/g,'<label $1>$2</label>');
markup=markup.replace(/(<label class="anv-qa-q"[^>]*>)<b>\d+<\/b>/g,'$1');
markup=markup.replace(/<a\b[^>]*href="https:\/\/www\.imvu\.com\/shop\/web_search\.php[^"]*"[^>]*>[\s\S]*?<\/a>/g,'');
markup=markup.replaceAll('alt="Celestial Boutique illustration"','alt="Nyxoria2 silver-haired anime heroine at the Amethyst Atelier"');
const cards=block(markup,'<div class="anv-section anv-note">').text.match(/class="anv-spotlight"/g)||[];if(cards.length!==6)throw Error('Expected exactly six Creator Note cards');
markup=require('./compat.cjs')(markup);
markup=require('./effects.cjs')(markup,host);
let css=fs.readFileSync(path.join(root,'source/base.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'source/refined.css'),'utf8')+'\n'+fs.readFileSync(path.join(root,'source/effects.css'),'utf8');
for(const key of sections)css+='\n#anv-page-'+key+':checked ~ .anv-tab-panels > .anv-panel-'+key+'{display:block}\n#anv-page-'+key+':checked ~ .anv-tab-navigation > label[for="anv-page-'+key+'"]{background:#e4c5dd;border-color:#f4e1ee;color:#39223e;font-weight:700;box-shadow:inset 0 -3px 0 #b47ba4}\n#anv-page-'+key+':focus-visible ~ .anv-tab-navigation > label[for="anv-page-'+key+'"]{outline:3px solid #f3d4e9;outline-offset:3px}\n';
function select(s,key){return s.replace(/\schecked="checked"/g,'').replace('id="anv-page-'+key+'"','id="anv-page-'+key+'" checked="checked"');}
function wrapper(s,title,local=true){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nyxoria2 · Starlit Amethyst · '+title+'</title><meta name="theme-color" content="#2b2035"><style>html{background:#1b1422}body{margin:0;padding:28px 14px;background:radial-gradient(ellipse at top,#58425f,#1b1422 70%)}@media(max-width:700px){body{padding:0}}</style></head><body>'+(local?s.replaceAll(host,'assets/'):s)+'<script>'+fs.readFileSync(path.join(root,'preview-effects.js'),'utf8')+'</script></body></html>';}
let depth=0;for(const m of markup.matchAll(/<\/?div\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(depth<0)throw Error('Extra closing DIV');}if(depth!==0)throw Error('Unclosed DIV');
const base=markup+'\n<style type="text/css">\n'+css+'\n</style>\n';
fs.mkdirSync(path.join(root,'previews'),{recursive:true});
const report={theme:'Starlit Amethyst',galleryCards:6,desktopGalleryColumns:3,previewCursorTrail:true,imvuScriptFree:true,source:'User pasted theme',faqCount:3,marketingPerksRemoved:true,homeImageFixed:true,creatorNoteCards:6,navbarColumnsDesktop:5,navbarRowsDesktop:2,navbarAnimation:'none',externalShopButtons:1,compatibilityFallback:true,sections:{},browserVerified:false};
for(const key of sections){const code=select(base,key),name='nyxoria-'+(key==='shop'?'Furniture':key);const ids=[...code.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(ids.length!==new Set(ids).size)throw Error('Duplicate IDs');for(const m of code.matchAll(/\bfor="([^"]+)"/g))if(!ids.includes(m[1]))throw Error('Missing label target');if((code.match(/type="radio"/g)||[]).length!==10||(code.match(/checked="checked"/g)||[]).length!==1)throw Error('Invalid tab defaults');if(select(code,'home')!==select(base,'home'))throw Error('Edition mismatch');
const p=code.indexOf('class="anv-tab-panel anv-panel-'+key+'"'),hero=code.slice(p).match(/class="anv-hero-art" src="([^"]+)"/)[1];if(!hero.endsWith('glam-'+key+'-v2.png'))throw Error('Wrong hero '+key);
if(/<script/i.test(code))throw Error('IMVU snippet must remain script-free');
for(const ext of ['html','txt'])fs.writeFileSync(path.join(root,name+'.'+ext),code);
fs.writeFileSync(path.join(root,'previews',name+'.html'),wrapper(code,key).replaceAll('src="assets/','src="../assets/').replaceAll("url('assets/","url('../assets/"));
report.sections[key]={file:name+'.html',hero,sha256:crypto.createHash('sha256').update(code).digest('hex')};}
for(const match of markup.matchAll(/src="https:\/\/raw[^\"]+\/([^\/"]+)"/g))if(!fs.existsSync(path.join(root,'assets',match[1])))throw Error('Missing image '+match[1]);
fs.writeFileSync(path.join(root,'index.html'),wrapper(select(base,'home'),'Home'));
fs.writeFileSync(path.join(root,'remote-preview.html'),wrapper(select(base,'home'),'Hosted image check',false));
const filtered=select(base,'home').replace(/<input\b[^>]*>/g,'');
fs.writeFileSync(path.join(root,'previews/nyxoria-compatibility.html'),wrapper(filtered,'Control filtering check').replaceAll('src="assets/','src="../assets/').replaceAll("url('assets/","url('../assets/"));

fs.writeFileSync(path.join(root,'validation.json'),JSON.stringify(report,null,2));
fs.writeFileSync(path.join(root,'README.txt'),'NYXORIA2 — STARLIT AMETHYST\n\nBased on your pasted HTML. Paste the matching nyxoria-*.txt into IMVU. Open index.html for the local preview.\n\nFixed the misspelled Home image URL; ten category illustrations are retained. Navbar uses five columns and two rows on desktop, with no shimmer animations or decorative escape codes. Smaller screens use two columns for readable labels. Creator Note has six cards. All cards use restrained hover lift, border accents and soft shadows. The three-question CSS accordion is retained. Reduced-motion and touch styles are included.\n\nShop Nyxoria2 is restored. The other catalogue buttons remain removed. If tab controls are removed by a host, all sections and Q&A answers remain visible and the navbar uses section anchors. Rebuild with node build.cjs. Live IMVU save filtering remains unverified.\n');
console.log('Built ten editions; Home image corrected, six Creator Note cards, three concise FAQ toggles.');
