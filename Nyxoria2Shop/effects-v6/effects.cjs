module.exports=function(markup,host){
function block(s,needle){const start=s.indexOf(needle);if(start<0)throw Error('Missing '+needle);let depth=0;for(const m of s.slice(start).matchAll(/<\/?div\b[^>]*>/g)){depth+=m[0].startsWith('</')?-1:1;if(depth===0)return {start,end:start+m.index+m[0].length,text:s.slice(start,start+m.index+m[0].length)};}throw Error('Unclosed block');}
const g=block(markup,'<div class="anv-gallery">');
const sixth='<div class="anv-art-frame"><div class="anv-art-img"><img src="'+host+'glam-pets-v2.png" width="1536" height="1024" alt="Silver-haired anime heroine with a fluffy white cat" loading="lazy" decoding="async"></div><span class="anv-art-cap">Moon Companion<small>Companion</small></span></div>';
markup=markup.slice(0,g.start)+g.text.slice(0,-6)+sixth+'</div>'+markup.slice(g.end);
const sparkles='<span class="anv-focus-particles" aria-hidden="true">'+Array.from({length:7},(_,i)=>'<i>'+((i%2)?'&#10023;':'&#10022;')+'</i>').join('')+'</span>';
markup=markup.replace(/(<div class="anv-hero")>/g,'$1 tabindex="0">'+sparkles);
markup=markup.replace(/(<div class="(?:anv-art-frame|anv-spotlight)")>/g,'$1 tabindex="0">'+sparkles);
markup=markup.replace(/(<label class="anv-collection"[^>]*)(>)/g,(_,open,close)=>open+' tabindex="0"'+close+sparkles);
markup=markup.replace(/(<div class="anv-section-head">)/g,'$1<span class="anv-section-jewel" aria-hidden="true">&#10022;</span>');
const ambient='<span class="anv-page-particles" aria-hidden="true">'+Array.from({length:18},(_,i)=>'<i>'+(i%3===0?'&#10023;':'&#183;')+'</i>').join('')+'</span>';
markup=markup.replace('<div class="anv-celestial anv-tab-app">','<div class="anv-celestial anv-tab-app">'+ambient);
const count=(block(markup,'<div class="anv-gallery">').text.match(/class="anv-art-frame"/g)||[]).length;if(count!==6)throw Error('Expected six gallery cards');
return markup;
};
