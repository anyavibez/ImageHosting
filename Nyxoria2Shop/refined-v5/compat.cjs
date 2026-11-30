module.exports=function(markup){
const url='https://www.imvu.com/shop/web_search.php?keywords=Nyxoria2&amp;within=creator_name&amp;quickfind=new&amp;sortorder=desc';
markup=markup.replace('<span class="anv-tab-hint">','<a class="anv-shop-link" href="'+url+'" target="_top">Shop Nyxoria2</a><span class="anv-tab-hint">');
markup=markup.replace(/<label (id="anv-tab-label-([^"]+)"[^>]*)>([^<]+)<\/label>/g,(_,attrs,key,text)=>'<label '+attrs+'>'+text+'</label><a class="anv-nav-fallback" href="#nyxoria-section-'+key+'">'+text+'</a>');
markup=markup.replace(/(<div class="anv-tab-panel anv-panel-([^"]+)")/g,'$1 id="nyxoria-section-$2"');
markup=markup.replace('<div class="anv-tab-panels">','<div class="anv-fallback-note">Browse each collection below. Use the section links to find your next edit.</div><div class="anv-tab-panels">');
return markup;
};
