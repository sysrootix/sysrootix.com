const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const t=JSON.parse($('#words').textContent), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const num=(x,n)=>new Intl.NumberFormat(t[0],{minimumFractionDigits:n,maximumFractionDigits:n}).format(x);
function reveal(el,dy=12,delay=0){
 if(!reduce)el.animate([{opacity:0,transform:'translateY('+dy+'px)'},{opacity:1,transform:'none'}],{duration:560,easing:'cubic-bezier(.22,.72,.2,1)',delay,fill:'backwards'})
}
const ns='http://www.w3.org/2000/svg';
function scene(mode){
 let s='<defs><pattern id="grid" width="84" height="42" patternUnits="userSpaceOnUse"><path d="M0 21L42 0 84 21 42 42Z" fill="none" stroke="#acc2d0" stroke-width=".65" opacity=".23"/></pattern><linearGradient id="fade" x2="0" y2="1"><stop offset=".23"/><stop offset=".78" stop-color="white"/><stop offset="1"/></linearGradient><mask id="mask"><rect width="600" height="440" fill="url(#fade)"/></mask><filter id="blur" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="16"/></filter>';
 const colors=[['#ffecbf','#ff9266','#ff7844','#913f28','#42261f'],['#defff2','#79fbd0','#27d9ac','#128673','#124338']];
 colors.forEach((p,j)=>[[0,1],[2,3],[3,4]].forEach(([a,b],i)=>{s+='<linearGradient id="c'+j+i+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+p[a]+'"/><stop offset="1" stop-color="'+p[b]+'"/></linearGradient>'}));
 s+='</defs><rect width="600" height="440" fill="url(#grid)" mask="url(#mask)"/>';
 const tower=(x,y,n,j)=>{
 const c=colors[j];
 s+='<g transform="translate('+x+','+y+')"><ellipse cy="-8" rx="112" ry="43" fill="'+c[2]+'" opacity=".28" filter="url(#blur)"/>';
 for(let h=0;h<3;h++)s+='<path d="M-124 0 0 -62 124 0 0 62Z" transform="scale('+(1+h*.13)+')" stroke="'+c[1]+'" stroke-dasharray="'+(h?'3 6':'0')+'" opacity="'+(.5-h*.13)+'" fill="none"/>';
 for(let h=0;h<n;h++){
 let yy=-h*(mode?29:19),th=mode?23:14;
 s+='<g transform="translate(0,'+yy+')"><g class="slab">';
 s+='<path d="M-102 -'+th+'L0 '+(51-th)+'V51L-102 0Z" fill="url(#c'+j+'1)" stroke="'+c[1]+'" stroke-width=".75"/>';
 s+='<path d="M102 -'+th+'L0 '+(51-th)+'V51L102 0Z" fill="url(#c'+j+'2)" stroke="'+c[2]+'" stroke-width=".85"/>';
 s+='<g transform="translate(0,-'+th+')"><path d="M-102 0 0 -51 102 0 0 51Z" fill="url(#c'+j+'0)" stroke="'+c[0]+'" stroke-width="1.4"/>';
 for(let i=1;i<=3;i++){let u=i*25.5;s+='<path d="M'+(-102+u)+' '+(-u/2)+'l102 51M'+(102-u)+' '+(-u/2)+'l-102 51" stroke="'+c[3]+'" stroke-opacity=".5" fill="none"/>'}
 s+='<path d="M-89 14l23 11M-60 28l4 2" stroke="'+c[0]+'" stroke-width="2.2"/><circle cx="89" cy="12" r="2.15" fill="'+c[0]+'"/><circle cx="82" cy="15.5" r="2.15" fill="'+c[1]+'"/></g></g></g>';
 }
 s+='</g>';
 };
 tower(168,342,mode?7:14,0);tower(429,342,1,1);
 $('#scene').innerHTML=s;
 all('.slab').forEach((el,i)=>reveal(el,-22,i*23));
}
function active(sel,b){all(sel).forEach(el=>el.setAttribute('aria-pressed',String(el===b)))}
all('[data-mode]').forEach(b=>b.onclick=()=>{
 let m=+b.dataset.mode;
 active('[data-mode]',b);
 $('.ratio').textContent=num(m?7.2:14.2,1)+'×';
 $('#cmd').textContent=m?'rustc':'cargo build';$('#pairs').textContent=m?'12':'6';
 $('#rt').textContent=num(m?110.23:275.42,2);$('#ra').textContent=num(m?15.30:19.34,2);
 scene(m);reveal($('.ratio'));reveal($('.readings'))
});
scene(0);
const linkBase=new URL('.',document.currentScript.src);
all('[data-bug]').forEach(b=>b.onclick=()=>{
 const i=+b.dataset.bug;
 active('[data-bug]',b);
 const q=[5,5,9,10][i],left=[6,11,2,1][i];
 $('#q').textContent=q;$('#left').textContent=left;
 $('#outcome').className=i?'rust':'mint';
 $('#outcome').textContent=(i?'× '+t[36]:'✓ '+t[35])+' / '+['step','conservation','whole','protected'][i];
 $('#why').textContent=t[37+i];$('#log').href=new URL(['v2-1','broken_conservation','broken_pack','broken_reserve'][i]+'.txt',linkBase);
 $('.boxes').innerHTML=Array.from({length:11},(_,k)=>'<i class="'+(k<q?(k>=9?'bad':'given'):k>=9?'kept':'')+'"></i>').join('');
 all('.boxes i').forEach((el,k)=>reveal(el,-8,k*18));reveal($('.outcome'))
});
$('[data-bug]').click();
all('[data-share]').forEach(b=>b.onclick=async()=>{
 const url=$('link[rel=canonical]').href;
 try{
 if(navigator.share&&matchMedia('(pointer:coarse)').matches)return await navigator.share({title:document.title,url});
 await navigator.clipboard.writeText(url);b.textContent=t[11]+' ✓';setTimeout(()=>b.textContent=t[10]+' ↗',2100)
 }catch(e){if(e.name!=='AbortError')window.prompt(t[58],url)}
});
document.addEventListener('click',e=>{if(!e.target.closest('#languages'))$('#languages').open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#languages').open=false});
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){reveal(e.target,22);io.unobserve(e.target)}}),{threshold:.04});
all('section:not(.hero)').forEach(el=>io.observe(el));
