const dialog=document.querySelector('dialog[aria-labelledby="photo-title"]'),pan=dialog.querySelector('.pan'),picture=pan.querySelector('img'),zoom=document.querySelector('#zoom');
const records=[...document.querySelectorAll('#record-fold [role=tabpanel]')];
let currentRecord=0;
function showRecord(index){
 currentRecord=(index+records.length)%records.length;
 const record=records[currentRecord];
 const title=record.dataset.title;
 document.querySelector('#photo-title').textContent=title+'　'+(currentRecord+1)+' / '+records.length;
 picture.alt=title;picture.onload=()=>pan.style.setProperty('--width',picture.naturalWidth+'px');
 picture.src=record.dataset.image;pan.classList.remove('large');zoom.textContent='放大';pan.scrollTo(0,0);
 if(!dialog.open){
  const source=document.querySelector('#record-photo').getBoundingClientRect();
  dialog.showModal();
  const frame=dialog.getBoundingClientRect();
  dialog.style.transformOrigin=(source.left+source.width/2-frame.left)+'px '+(source.top+source.height/2-frame.top)+'px';
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   dialog.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'scale(1)'}],{duration:180,easing:'ease-out'});
  }
 }
}
document.querySelector('#record-photo').onclick=()=>showRecord(records.findIndex(record=>!record.hidden));
document.querySelector('#next').onclick=()=>showRecord(currentRecord+1);
document.querySelector('#prev').onclick=()=>showRecord(currentRecord-1);
dialog.addEventListener('keydown',event=>{
 if(pan.classList.contains('large'))return;
 if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();showRecord(currentRecord+(event.key==='ArrowRight'?1:-1));}
});
for(const group of document.querySelectorAll('[role="tablist"]')){
 const tabs=[...group.querySelectorAll('[role="tab"]')];
 function select(tab){
  const active=document.getElementById(tab.getAttribute('aria-controls'));
  if(active.dataset.image){
   const photo=group.closest('article').querySelector('.entry-art img');
   photo.src=active.dataset.image;photo.alt=active.dataset.title;

  }
  for(const item of tabs){
   const selected=item===tab;
   item.setAttribute('aria-selected',String(selected));item.tabIndex=selected?0:-1;
   document.getElementById(item.getAttribute('aria-controls')).hidden=!selected;
  }
 }
 tabs.forEach((tab,index)=>{
  tab.onclick=()=>select(tab);
  tab.onkeydown=event=>{
   const move={ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1};
   if(!(event.key in move))return;
   event.preventDefault();const next=tabs[move[event.key]];select(next);next.focus();
  };
 });
}
zoom.onclick=()=>{zoom.textContent=pan.classList.toggle('large')?'适应宽度':'放大'};
document.querySelector('#close').onclick=()=>dialog.close();
const cuts={15:[.127,.739],17:[.136,.852],18:[.111,.747],19:[.004,.815],4:[.002,.794],5:[0,.746]};
async function layout(){await Promise.all([...document.querySelectorAll('.cover')].map(async img=>{
 await img.decode();const [a,b]=cuts[img.dataset.work];const frame=document.createElement('div');frame.className='media-cut';frame.style.setProperty('--cut-ratio',img.naturalWidth/(img.naturalHeight*(b-a)));frame.style.setProperty('--offset',(-100*a/(b-a))+'%');img.before(frame);frame.append(img)
}));await document.fonts.ready;refresh();document.body.dataset.ready='yes'}
const story=document.querySelector('.story'),nav=document.querySelector('.chapter-top');
function refresh(){story.style.setProperty('--nav-height',nav.offsetHeight+'px')}
new ResizeObserver(refresh).observe(nav);
layout();


function setExpanded(button,expanded){
 const content=document.getElementById(button.getAttribute('aria-controls'));
 if(!expanded)content.querySelector('[role=tab]')?.click();
 content.hidden=!expanded;
 button.setAttribute('aria-expanded',String(expanded));
 button.textContent=expanded?'收起':button.dataset.label;
 if(expanded && content.id==='bandao-fold')document.querySelector('#tab-invest').click();
}
for(const button of document.querySelectorAll('.open-file')){
 button.onclick=()=>setExpanded(button,button.getAttribute('aria-expanded')!=='true');
}
document.querySelector('.primary-entry').onclick=()=>setExpanded(document.querySelector('#record .open-file'),true);
