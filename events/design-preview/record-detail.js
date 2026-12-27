'use strict';
function attachRecordDetails(rows,build){
 const list=document.querySelector('#record-list'),dialog=document.querySelector('#record-dialog'),detail=document.querySelector('#record-detail');
 let opener=null,state=null,startedOutside=false;
 function openRecord(row,trigger){
  detail.innerHTML=build(row);
  opener=trigger;state={x:window.scrollX,y:window.scrollY,style:document.body.getAttribute('style'),behavior:document.documentElement.style.scrollBehavior};
  const gutter=window.innerWidth-document.documentElement.clientWidth;
  Object.assign(document.body.style,{position:'fixed',top:'-'+state.y+'px',left:'-'+state.x+'px',width:'100%',overflow:'hidden',paddingRight:gutter+'px'});
  dialog.showModal();detail.scrollTop=0;
 }
 list.addEventListener('click',e=>{const trigger=e.target.closest('[data-record]');if(trigger&&rows[Number(trigger.dataset.record)])openRecord(rows[Number(trigger.dataset.record)],trigger)});
 document.querySelector('#record-close').addEventListener('click',()=>dialog.close());
 function outside(e){const r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
 dialog.addEventListener('pointerdown',e=>{startedOutside=outside(e)});
 dialog.addEventListener('click',e=>{if(startedOutside&&outside(e))dialog.close();startedOutside=false});
 dialog.addEventListener('close',()=>{if(!state)return;const s=state;state=null;if(s.style===null)document.body.removeAttribute('style');else document.body.setAttribute('style',s.style);document.documentElement.style.scrollBehavior='auto';window.scrollTo(s.x,s.y);document.documentElement.style.scrollBehavior=s.behavior;opener?.focus({preventScroll:true})});
}
const artistNames=['RAY','内山結愛','甲斐莉乃','白川さやか','月日','琴山しずく','愛海','月海まお','紬実詩','春音友希'];
function groupedRecords(rows,artistIndex,nameIndex){
 const groups=new Map();
 rows.forEach((row,i)=>{if(!String(row[nameIndex]??'').trim())return;const artist=namesText(row[artistIndex]).trim();const key=artist&&artist!=='-'?artist:'出演者未登録';if(!groups.has(key))groups.set(key,[]);groups.get(key).push({row,i})});
 const rank=name=>artistNames.includes(name)?artistNames.indexOf(name):artistNames.length;
 const timeKey=s=>String(s??'').replace(/ (\d):/,' 0$1:');
 return [...groups].sort(([a],[b])=>rank(a)-rank(b)).map(([artist,records])=>[artist,records.sort((a,b)=>timeKey(a.row[0]).localeCompare(timeKey(b.row[0]))||a.i-b.i)]);
}
