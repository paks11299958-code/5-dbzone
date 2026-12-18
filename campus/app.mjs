import {floors,nodes,distance} from './office-paths.mjs';
import {createWalker} from './office-walk.mjs';
import {setupConsultation} from './consult.mjs';
const $=s=>document.querySelector(s),walker=createWalker('f0_garden'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const scene=$('#viewport'),picture=$('#floorImage'),visitor=$('#visitor'),info=$('#info');
let visibleFloor=-1,action=null,selected=null,last=0,clock=0,frame='',lastOpener=null;
const spritePaths={};
// Load each frame once. Object URLs also avoid repeated image requests during walking.
for(const direction of ['front','back'])for(let n=1;n<=4;n++){
 const name=`f_${direction}${n}`,src=`/campus/${name}.webp`;
 spritePaths[name]=src;
 fetch(src).then(response=>{if(!response.ok)throw new Error('걸음 그림을 불러오지 못했습니다.');return response.blob();})
  .then(blob=>{spritePaths[name]=URL.createObjectURL(blob);if(frame===name)$('#sprite').src=spritePaths[name];}).catch(()=>{});
}
function roomButton(room){
 const b=document.createElement('button');b.className='destination';b.dataset.room=room.id;
 b.style.setProperty('--x',room.lx+'%');b.style.setProperty('--y',room.ly+'%');b.textContent=room.name;
 b.setAttribute('aria-pressed',String(selected===room.id));b.addEventListener('click',()=>go(room.target,room.name,room,b));return b;
}
function closeStairs(){
 const restore=$('#stairsMenu').contains(document.activeElement);
 $('#stairsMenu').hidden=true;$('#stairs').setAttribute('aria-expanded','false');
 if(restore)($('#stairs').hidden?$(`nav [data-floor="${visibleFloor}"]`):$('#stairs')).focus();
}
function renderFloor(floor){
 const active=document.activeElement;
 const restoreFocus=$('#destinations').contains(active)||(floor===0&&(active===$('#stairs')||$('#stairsMenu').contains(active)));
 visibleFloor=floor;const data=floors[floor];scene.classList.toggle('exterior',floor===0);
 picture.src=floor===0?'/campus/scene.png':`/campus/office-${floor}f.png?v=20261218`;
 picture.alt=floor===0?'디비존 사옥과 앞마당 정원':`디비존 ${floor}층 ${data.title}`;
 scene.setAttribute('aria-label',picture.alt);$('#imageError').hidden=true;
 $('#floorNumber').textContent=floor===0?'전체':floor+'층';$('#floorName').textContent=data.title;
 const destinations=$('#destinations');destinations.replaceChildren();
 if(floor===0){
  for(const f of [3,2,1]){
   const button=document.createElement('button');button.className='destination';
   button.style.setProperty('--x','50%');button.style.setProperty('--y',({3:21,2:42,1:62})[f]+'%');
   button.textContent=`${f}층 · ${floors[f].title}`;button.dataset.floorTarget=String(f);
   button.addEventListener('click',()=>visitFloor(f,button));destinations.append(button);
  }
 }else for(const room of data.rooms)destinations.append(roomButton(room));
 $('#stairs').hidden=floor===0;closeStairs();
 $('#stairsUp').hidden=floor>=3;$('#stairsUp').textContent=`${floor+1}층으로 올라가기`;
 $('#stairsDown').textContent=floor===1?'앞마당으로 나가기':`${floor-1}층으로 내려가기`;
 updateNavigation();
 if(restoreFocus)$(`nav [data-floor="${floor}"]`).focus();
}
function updateNavigation(){
 const targetFloor=action?nodes[action.target].floor:null;
 document.querySelectorAll('nav [data-floor]').forEach(b=>{
  b.setAttribute('aria-pressed',String(Number(b.dataset.floor)===visibleFloor));
  b.classList.toggle('pending',targetFloor!==null&&targetFloor!==visibleFloor&&Number(b.dataset.floor)===targetFloor);
 });
}
function draw(){
 const state=walker.snapshot();if(state.pos.floor!==visibleFloor)renderFloor(state.pos.floor);
 visitor.style.left=state.pos.x/10+'%';visitor.style.top=state.pos.y/10+'%';
 $('#visitorBadge').style.transform=state.pos.x>920?'translateX(-85%)':'translateX(-50%)';
 const direction=state.direction.y<-1?'back':'front';
 const next=state.moving?`f_${direction}${Math.floor(clock*7)%4+1}`:'f_front1';
 if(next!==frame){frame=next;$('#sprite').src=spritePaths[next];}
 $('#sprite').style.transform=state.moving&&state.direction.x<-1?'scaleX(-1)':'';
 $('#travelBar').hidden=!state.moving;$('#stop').disabled=!state.moving;
 scene.dataset.moving=String(state.moving);
 if(state.moving&&action){
  $('#travelText').textContent=state.crossing?`${nodes[action.target].floor||'앞마당'}${nodes[action.target].floor?'층':''}으로 이동하고 있어요.`:`${action.name}(으)로 걷고 있어요.`;
 }
}
function arrive(target){
 if(!action||action.target!==target)return;
 const arrived=action;action=null;draw();updateNavigation();$('#status').textContent=`${arrived.name}에 도착했어요.`;
 if(arrived.room){
  $('#infoFloor').textContent=arrived.room.floor+'층';$('#infoTitle').textContent=arrived.room.name;
  $('#infoText').textContent=arrived.room.description;$('#startConsult').hidden=arrived.room.id!=='reception';
  info.hidden=false;
 }
}
function go(target,name,room=null,opener=null){
 if($('#consultDialog').open)return;
 info.hidden=true;closeStairs();selected=room?.id||null;lastOpener=opener;
 action={target,name,room};
 document.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.room===selected)));
 const result=walker.travel(target,{instant:reduce.matches});draw();updateNavigation();
 $('#status').textContent=`${name}(으)로 이동합니다.`;if(result.arrived)arrive(result.arrived);
}
function visitFloor(floor,opener=null){go(floor===0?'f0_garden':`f${floor}_entry`,floor===0?'앞마당 정원':`${floor}층 입구`,null,opener);}
function stop(message=true){walker.stop();action=null;selected=null;document.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed','false'));draw();updateNavigation();if(message)$('#status').textContent='현재 위치에 멈췄어요. 다음 공간을 골라주세요.';}
function closeInfo(){
 if(info.hidden)return;
 info.hidden=true;
 if(lastOpener?.isConnected&&!lastOpener.closest('[hidden]'))lastOpener.focus();
 else $(`nav [data-floor="${visibleFloor}"]`).focus();
}
for(const b of document.querySelectorAll('nav [data-floor]'))b.addEventListener('click',()=>visitFloor(Number(b.dataset.floor),b));
$('#stop').onclick=()=>stop();$('#closeInfo').onclick=closeInfo;
$('#receptionShortcut').onclick=()=>{const room=floors[1].rooms.find(r=>r.id==='reception');go(room.target,'1층 안내',room,$('#receptionShortcut'));};
$('#stairs').onclick=()=>{
 if(!$('#stairsMenu').hidden){closeStairs();return;}
 $('#stairsMenu').hidden=false;$('#stairs').setAttribute('aria-expanded','true');
 ($('#stairsUp').hidden?$('#stairsDown'):$('#stairsUp')).focus();
};
$('#stairsUp').onclick=()=>visitFloor(visibleFloor+1,$('#stairsUp'));
$('#stairsDown').onclick=()=>visitFloor(visibleFloor-1,$('#stairsDown'));
// Clicking an open corridor chooses the nearest walking point, never a straight line through desks.
scene.addEventListener('click',event=>{
 if(event.target!==picture)return;
 const rect=scene.getBoundingClientRect(),point={x:(event.clientX-rect.left)/rect.width*1000,y:(event.clientY-rect.top)/rect.height*1000};
 const candidates=Object.entries(nodes).filter(([id,p])=>p.floor===visibleFloor&&!id.includes('stair'));
 const nearest=candidates.sort((a,b)=>distance(a[1],point)-distance(b[1],point))[0];
 if(nearest&&distance(nearest[1],point)<65)go(nearest[0],visibleFloor===0?'앞마당 정원':`${visibleFloor}층 복도`);
 closeStairs();
});
function animate(time){const dt=last?Math.min((time-last)/1000,.2):0;last=time;clock+=dt;const result=walker.tick(dt);if(walker.snapshot().moving||result.arrived)draw();if(result.arrived)arrive(result.arrived);requestAnimationFrame(animate);}
reduce.addEventListener('change',()=>{if(reduce.matches&&action){const result=walker.travel(action.target,{instant:true});draw();if(result.arrived)arrive(result.arrived);}});
window.addEventListener('resize',draw);document.addEventListener('visibilitychange',()=>last=0);
picture.addEventListener('error',()=>$('#imageError').hidden=false);picture.addEventListener('load',()=>$('#imageError').hidden=true);
$('#retryImage').onclick=()=>{picture.src=(visibleFloor===0?'/campus/scene.png':`/campus/office-${visibleFloor}f.png`)+`?v=20261218&retry=${Date.now()}`;};
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('#consultDialog').open){if(!$('#stairsMenu').hidden)closeStairs();else closeInfo();}});
setupConsultation(()=>stop(false));draw();requestAnimationFrame(animate);
window.__office={snapshot:()=>({...walker.snapshot(),visibleFloor,selected,action:action?{target:action.target,name:action.name}:null})};
