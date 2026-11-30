const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=__dirname,host='https://raw.githubusercontent.com/anyavibez/ImageHosting/main/Nyxoria2Shop/pearl-noir-v1/assets/';
const keys=['home','shop','rooms','clothing','accessories','avatar-poses','body','pets','cutouts','creator-only'];
let markup=fs.readFileSync(path.join(root,'source/previous.html'),'utf8').split('<style')[0].replace(/<!--[\s\S]*?-->/g,'').trim();
markup=markup.replace(/<span class="anv-(?:focus|page)-particles"[^>]*>[\s\S]*?<\/span>/g,'');
function at(s,start){let depth=0;for(const m of s.slice(start).matchAll(/<\/?div\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(depth===0)return {start,end:start+m.index+m[0].length,text:s.slice(start,start+m.index+m[0].length)};}throw Error('Unclosed block');}
function block(s,needle){const start=s.indexOf(needle);if(start<0)throw Error('Missing '+needle);return at(s,start);}
const spark='<span class="anv-sparks" aria-hidden="true"><i>&#10022;</i><i>&#10023;</i><i>&#183;</i></span>';
markup=markup.replace(/(<div class="anv-hero"[^>]*>)/g,'$1'+spark).replace(/(<div class="anv-art-frame"[^>]*>)/g,'$1'+spark).replace(/(<label class="anv-collection"[^>]*>)/g,'$1'+spark);
// Explicit table cells remain three by two even if optional styling is lost.
const gallery=block(markup,'<div class="anv-gallery">'),cards=[];
for(const m of gallery.text.matchAll(/<div class="anv-art-frame"[^>]*>/g))cards.push(at(gallery.text,m.index).text);
if(cards.length!==6)throw Error('Six gallery cards required');
const table='<table class="anv-gallery-table" role="presentation" width="100%" style="width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0"><tbody>'+[0,3].map(n=>'<tr>'+cards.slice(n,n+3).map(s=>'<td style="width:33.333%;vertical-align:top;padding:9px">'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
markup=markup.slice(0,gallery.start)+table+markup.slice(gallery.end);
const nav=block(markup,'<div class="anv-tab-navigation"'),entries=[...nav.text.matchAll(/(<label id="anv-tab-label-[\s\S]*?<\/label><a class="anv-nav-fallback"[\s\S]*?<\/a>)/g)].map(x=>x[1]);
if(entries.length!==10)throw Error('Ten navbar entries required');
const navTable='<div class="anv-tab-navigation" aria-label="Choose a shop section"><table class="anv-nav-table" role="presentation" width="100%" style="width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0"><tbody>'+[0,5].map(n=>'<tr>'+entries.slice(n,n+5).map(s=>'<td style="width:20%;padding:4px">'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
markup=markup.slice(0,nav.start)+navTable+markup.slice(nav.end);
markup=markup.replace(/<img\b([^>]*)>/g,(_,a)=>'<img'+a+' style="display:block;width:100%;'+(a.includes('anv-hero-art')?'height:100%;object-fit:cover':'height:auto')+'">');
const ambient='<span class="anv-ambient" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<i style="left:'+([6,32,75,91,18,61,86,38,9,73,46,94][i])+'%;top:'+(9+i*7.4)+'%;animation-delay:-'+(i*1.3)+'s">'+(i%3?'&#183;':'&#10023;')+'</i>').join('')+'</span>';
markup=markup.replace('<div class="anv-celestial anv-tab-app">','<div class="anv-celestial anv-tab-app">'+ambient);
// Critical rules are complete before any optional visual CSS.
let critical='.anv-celestial .anv-tab-panel{display:block}.anv-celestial .anv-tab-navigation label{display:none}.anv-celestial .anv-nav-fallback{display:block}.anv-celestial .anv-qa-a{display:block}.anv-celestial .anv-page-radio,.anv-celestial .anv-qa-toggle{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0,0,0,0)}.anv-celestial .anv-page-radio:checked~.anv-tab-panels>.anv-tab-panel{display:none}.anv-celestial .anv-page-radio:checked~.anv-tab-navigation label{display:block}.anv-celestial .anv-page-radio:checked~.anv-tab-navigation .anv-nav-fallback,.anv-celestial .anv-page-radio:checked~.anv-fallback-note{display:none}.anv-celestial .anv-qa-toggle~.anv-qa-a{display:none}.anv-celestial .anv-qa-toggle:checked~.anv-qa-a{display:block}';
for(const k of keys)critical+='#anv-page-'+k+':checked~.anv-tab-panels>.anv-panel-'+k+'{display:block}#anv-page-'+k+':checked~.anv-tab-navigation label[for="anv-page-'+k+'"]{background:#dec0d8;color:#3b2645;border-color:#eed4e7;box-shadow:inset 0 -3px 0 #b487b0}';
const css=fs.readFileSync(path.join(root,'source/compatible.css'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s+/g,' ').replace(/\s*([{};:,])\s*/g,'$1').trim();
function select(s,k){return s.replace(/\schecked="checked"/g,'').replace('id="anv-page-'+k+'"','id="anv-page-'+k+'" checked="checked"');}
const base='<style type="text/css">'+critical+'</style>'+markup+'<style type="text/css">'+css+'</style>';
function wrapper(s,k){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nyxoria2 · Compatible Starlit · '+k+'</title><style>html{background:#1b1422}body{margin:0;padding:24px 12px;background:radial-gradient(ellipse at top,#58425f,#1b1422 70%)}@media(max-width:700px){body{padding:0}}</style></head><body>'+s.replaceAll(host,'assets/')+'</body></html>';}
fs.mkdirSync(path.join(root,'previews'),{recursive:true});
const report={theme:'Compatible Starlit',criticalCssFirst:true,galleryTableRows:2,galleryTableColumns:3,particles:true,cursorTrail:false,sections:{},browserVerified:false};
for(const k of keys){const code=select(base,k),name='nyxoria-'+(k==='shop'?'Furniture':k);if(code.length>=55000)throw Error('Snippet too large: '+code.length);if(/<script/i.test(code))throw Error('Scripts are not allowed');const ids=[...code.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);if(ids.length!==new Set(ids).size)throw Error('Duplicate IDs');for(const m of code.matchAll(/\bfor="([^"]+)"/g))if(!ids.includes(m[1]))throw Error('Missing label target');if((code.match(/checked="checked"/g)||[]).length!==1)throw Error('Invalid selected tab');
for(const ext of ['html','txt'])fs.writeFileSync(path.join(root,name+'.'+ext),code);
fs.writeFileSync(path.join(root,'previews',name+'.html'),wrapper(code,k).replaceAll('src="assets/','src="../assets/').replaceAll("url('assets/","url('../assets/"));report.sections[k]={file:name+'.html',characters:code.length,sha256:crypto.createHash('sha256').update(code).digest('hex')};}
fs.writeFileSync(path.join(root,'index.html'),wrapper(select(base,'home'),'Home'));
fs.writeFileSync(path.join(root,'previews/nyxoria-compatibility.html'),wrapper(select(base,'home').replace(/<input\b[^>]*>/g,''),'Filtered controls').replaceAll('src="assets/','src="../assets/').replaceAll("url('assets/","url('../assets/"));
fs.writeFileSync(path.join(root,'validation.json'),JSON.stringify(report,null,2));
fs.writeFileSync(path.join(root,'README.txt'),'COMPATIBLE STARLIT\n\nPaste the complete matching nyxoria-*.txt file, replacing the previous description. Open index.html to preview.\n\nThe snippet is kept below 55,000 characters. Critical tab and fallback rules are at the beginning. Gallery uses an explicit two-row, three-column table with inline sizing. Page and hover particles remain; cursor-following particles are absent.\n\nIf INPUT controls are removed, all sections and answers stay visible and the navbar uses section links. This is a compatibility fallback, not a reproduction of every IMVU filter.\n\nRebuild with node build.cjs.\n');
console.log('Built compact snippets: '+base.length+' characters; essential CSS '+critical.length+' characters.');
