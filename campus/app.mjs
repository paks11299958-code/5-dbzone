import {createFloorLayout,floorPosition,paintFloor} from './floor-layout.mjs';
import {setupConsultation} from './consult.mjs';
import {nodes,edges,rooms,halls,routeFrom,distance} from './paths.mjs';
const $=s=>document.querySelector(s),svg=$('#world'),viewport=$('#viewport'),status=$('#status'),ns='http://www.w3.org/2000/svg',reduce=matchMedia('(prefers-reduced-motion:reduce)');
const state={pos:{...nodes.garden},edge:['garden','garden'],view:'all',moving:false,steps:[],segment:null,target:null,selected:null},labels=[];let last=0,clock=0,frame='f_front1',floorLayout=null;
const floorScene=svgEl('g',{id:'floorScene'});svg.insertBefore(floorScene,$('#destinations'));
const assets=window.SCENE_ASSETS||{},spritePath=n=>assets[n]||`/campus/${n}.webp`;
function svgEl(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;}
function draw(){
 const pos=floorLayout?floorPosition(floorLayout,state.pos.x):state.pos;
 $('#avatar').setAttribute('transform',`translate(${pos.x} ${pos.y})`);
 $('#stop').disabled=!state.moving;$('#stop').textContent='걷기 멈추기';$('#stop').hidden=!state.moving;svg.dataset.moving=String(state.moving);
}
function centerPlayer(){
 if(floorLayout){viewport.scrollLeft=0;updatePan();return;}
 viewport.scrollLeft=Math.max(0,state.pos.x/1536*svg.clientWidth-viewport.clientWidth/2);updatePan();
}
function setView(view,center=true){
 state.view=String(view);const compact=matchMedia('(max-width:800px)').matches;
 floorLayout=state.view==='all'?null:createFloorLayout(rooms,state.view,compact);
 svg.dataset.view=state.view;$('.scene-wrap').classList.toggle('floor-fit',!!floorLayout);
 floorScene.style.display=floorLayout?'':'none';
 if(floorLayout){
  svg.setAttribute('viewBox',`0 0 ${floorLayout.width} ${floorLayout.height}`);
  paintFloor(floorLayout,floorScene,svgEl,$('#sceneImage').getAttribute('href'),room=>go(`f${room.floor}_${room.x}`,`${room.floor}층 ${room.name}`,room.floor,room),()=>document.querySelector('[data-floor=all]').click());
 }else svg.setAttribute('viewBox','0 0 1536 1024');
 document.querySelectorAll('[data-floor]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.floor===state.view)));
 labels.forEach(({room,el})=>el.style.display=state.view==='all'||state.view===String(room.floor)?'':'none');
 document.querySelector('[data-floor=all]').textContent=compact?'모든 층':'사옥 전체';
 $('#viewTitle').textContent=state.view==='all'?'방 이름을 누르면 ‘나’ 캐릭터가 걸어가요.':`${state.view}층 · ${['안내와 운영','기술 개발','대표실과 정원'][Number(state.view)-1]}`;
 if(center)requestAnimationFrame(centerPlayer);requestAnimationFrame(updatePan);draw();
}
function stop(message=true){state.steps=[];state.segment=null;state.moving=false;state.target=null;frame='f_front1';$('#sprite').setAttribute('href',spritePath('f_front1'));draw();if(message)status.textContent='현재 위치에 멈췄어요. 다음 공간을 골라주세요.';}
function selection(id){state.selected=id;document.querySelectorAll('[data-room]').forEach(b=>{const selected=b.dataset.room===id;b.setAttribute('aria-pressed',String(selected));b.classList.toggle('selected',selected);});}
function go(target,name,view=null,room=null){const steps=routeFrom(state.pos,state.edge,target);stop(false);$('#info').hidden=true;selection(room?.id||null);state.target={target,name,view,room};state.steps=steps;state.moving=true;if(state.view!=='all'&&(String(nodes[target].floor)!==state.view||state.pos.floor!==nodes[target].floor))setView('all',false);status.textContent=steps.some(step=>step.edge.some(id=>/^s\d/.test(id)))?`${name}(으)로 계단을 따라 이동하고 있어요.`:`${name}(으)로 걸어가고 있어요.`;draw();if(reduce.matches){state.pos={...nodes[target]};state.edge=[target,target];finish();}}
function finish(){const target=state.target;stop(false);if(!target)return;status.textContent=`${target.name}에 도착했어요.`;if(target.view!==null)setView(target.view);else centerPlayer();if(target.room){$('#startConsult').hidden=target.room.id!=='reception';$('#infoNote').textContent=target.room.id==='reception'?'기존 디비존 홈페이지의 상담으로 연결됩니다.':'다른 공간을 선택해 계속 둘러보세요.';$('#infoFloor').textContent=`${target.room.floor}층`;$('#infoTitle').textContent=target.room.name;$('#infoText').textContent=target.room.description;$('#info').hidden=false;}}
function advance(dt){let budget=dt*180;while(state.moving&&budget>0){if(!state.segment){const step=state.steps.shift();if(!step){finish();break;}state.segment={...step,from:{...state.pos},length:distance(state.pos,nodes[step.to]),done:0};state.edge=[...step.edge];}const s=state.segment,dest=nodes[s.to],take=Math.min(budget,s.length-s.done);s.done+=take;budget-=take;const t=s.length<.001?1:s.done/s.length;state.pos={x:s.from.x+(dest.x-s.from.x)*t,y:s.from.y+(dest.y-s.from.y)*t,floor:s.from.floor+(dest.floor-s.from.floor)*t};if(t>=1){state.pos={...dest};state.edge=[s.to,s.to];state.segment=null;}}
 if(state.moving){const dir=state.segment&&nodes[state.segment.to].y<state.pos.y-1?'back':'front',next=`f_${dir}${Math.floor(clock*7)%4+1}`;if(next!==frame){frame=next;$('#sprite').setAttribute('href',spritePath(next));}centerPlayer();}draw();}
for(const room of rooms){const width=room.name.length*32+28,g=svgEl('g',{class:'room-label',transform:`translate(${room.x} ${room.labelY})`,role:'button',tabindex:0,'aria-label':`${room.floor}층 ${room.name}으로 걷기`,'aria-pressed':'false','data-room':room.id}),r=svgEl('rect',{x:-width/2,y:-20,width,height:36,rx:16}),t=svgEl('text',{'text-anchor':'middle',y:5});t.textContent=room.name;const hit=svgEl('rect',{class:'room-hit',x:-width/2,y:-54,width,height:108,fill:'transparent',stroke:'none'});g.append(hit,r,t);const action=()=>go(`f${room.floor}_${room.x}`,`${room.floor}층 ${room.name}`,room.floor,room);g.addEventListener('click',action);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action();}});$('#destinations').append(g);labels.push({room,el:g,width});}
document.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>{const v=b.dataset.floor;$('#info').hidden=true;if(v==='all'){if(state.target)state.target.view=null;setView('all');status.textContent=state.moving?'사옥 전체에서 이동 경로를 보여드려요.':'현재 위치에서 사옥을 둘러보고 있어요.';}else go(`f${v}_650`,`${v}층 복도`,v);});
$('#garden').onclick=()=>{setView('all',false);go('garden','앞마당 정원','all');};$('#stop').onclick=()=>stop();$('#overview').onclick=()=>{$('#info').hidden=true;setView('all');};$('#closeInfo').onclick=()=>{$('#info').hidden=true;};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#consultDialog').open)$('#info').hidden=true;});
let down;svg.addEventListener('pointerdown',e=>{if(e.target.id==='sceneImage')down={x:e.clientX,y:e.clientY};else down=null;});svg.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>7){down=null;return;}down=null;const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());const f=Object.keys(halls).find(f=>Math.abs(point.y-halls[f])<18&&point.x>=175&&point.x<=1300);if(!f)return;const target=Object.entries(nodes).filter(([id,n])=>id.startsWith(`f${f}_`)).sort((a,b)=>Math.abs(a[1].x-point.x)-Math.abs(b[1].x-point.x))[0][0];go(target,`${f}층 복도`,state.view==='all'?null:f);});svg.addEventListener('pointercancel',()=>down=null);
function animate(t){const dt=last?Math.min((t-last)/1000,.2):0;last=t;clock+=dt;if(state.moving)advance(dt);requestAnimationFrame(animate);}setView('all');requestAnimationFrame(animate);window.addEventListener('resize',()=>{setView(state.view,false);if(!state.moving)centerPlayer();});document.addEventListener('visibilitychange',()=>last=0);
window.__scene={snapshot:()=>({pos:{...state.pos},edge:[...state.edge],view:state.view,moving:state.moving,selected:state.selected,target:state.target?.target}),go,stop,nodes,edges,routeFrom};

function updatePan(){
 if(floorLayout){
  $('#panControls').hidden=true;
  document.querySelectorAll('[data-marker]').forEach(el=>el.hidden=true);
  labels.forEach(({room,el})=>{
   const cell=floorLayout.cells.find(cell=>cell.room.id===room.id);
   el.style.visibility=cell?'':'hidden';el.setAttribute('tabindex',cell?'0':'-1');
   if(cell)el.setAttribute('transform',`translate(${cell.labelX} ${cell.labelY})`);
  });draw();return;
 }
 const max=viewport.scrollWidth-viewport.clientWidth,small=matchMedia('(max-width:800px)').matches;
 $('#panControls').hidden=max<1;
 $('#panRange').value=max>0?String(viewport.scrollLeft/max*100):'0';
 $('#panLeft').disabled=viewport.scrollLeft<2;$('#panRight').disabled=viewport.scrollLeft>max-2;
 const box=svg.viewBox.baseVal,scale=svg.clientWidth/box.width,labelScale=state.view==='all'?1:Math.min(1,(small ? 0.55 : 0.9)/scale);draw();
 document.querySelectorAll('[data-marker]').forEach(el=>{const f=Number(el.dataset.marker);el.hidden=!small||(state.view!=='all'&&state.view!==String(f));el.style.top=((halls[f]-box.y)*scale-32)+'px';});
 const rows={1:[],2:[],3:[]};
 labels.forEach(item=>{const {room,el,width}=item,center=(room.x-box.x)*scale-viewport.scrollLeft;el.setAttribute('transform',`translate(${room.x} ${room.labelY}) scale(${labelScale})`);const clipped=center<0||center>viewport.clientWidth;el.style.visibility=clipped?'hidden':'';el.setAttribute('tabindex',clipped?'-1':'0');if(small&&!clipped&&(state.view==='all'||state.view===String(room.floor)))rows[room.floor].push({...item,w:width*scale*labelScale,left:Math.max(8,Math.min(center-width*scale*labelScale/2,viewport.clientWidth-8-width*scale*labelScale))});});
 for(const row of Object.values(rows)){
   row.sort((a,b)=>a.room.x-b.room.x);
   for(let i=1;i<row.length;i++)row[i].left=Math.max(row[i].left,row[i-1].left+row[i-1].w+6);
   for(let i=row.length-1;i>=0;i--)row[i].left=Math.min(row[i].left,i===row.length-1?viewport.clientWidth-8-row[i].w:row[i+1].left-6-row[i].w);
   row.forEach(item=>{const x=box.x+(item.left+item.w/2+viewport.scrollLeft)/scale;item.el.setAttribute('transform',`translate(${x} ${item.room.labelY}) scale(${labelScale})`);});
 }
}
viewport.addEventListener('scroll',updatePan,{passive:true});
$('#panRange').addEventListener('input',()=>{if(state.moving)stop();viewport.scrollLeft=Number($('#panRange').value)/100*(viewport.scrollWidth-viewport.clientWidth);updatePan();});
for(const [id,direction] of [['#panLeft',-1],['#panRight',1]])$(id).onclick=()=>{if(state.moving)stop();viewport.scrollLeft+=direction*viewport.clientWidth*.65;updatePan();};
$('#receptionShortcut').onclick=()=>{const room=rooms.find(r=>r.id==='reception');go('f1_650','1층 안내',1,room);};
setupConsultation(()=>stop(false));
