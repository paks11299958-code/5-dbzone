import {nodes,routeFrom,distance} from './office-paths.mjs';

export function createWalker(initial='f1_entry') {
  let pos={...nodes[initial]},edge=[initial,initial],steps=[],segment=null,target=null,moving=false;
  function stop(){steps=[];segment=null;target=null;moving=false;}
  function travel(next,{instant=false}={}){
    if(!nodes[next])throw new Error('알 수 없는 목적지');
    const route=routeFrom(pos,edge,next);stop();target=next;
    if(instant){pos={...nodes[next]};edge=[next,next];target=null;return {arrived:next};}
    steps=route;moving=true;return {};
  }
  function tick(seconds){
    let budget=Math.max(0,Math.min(seconds,.2))*175;
    while(moving&&budget>0){
      if(!segment){
        const step=steps.shift();
        if(!step){const arrived=target;stop();return {arrived};}
        const destination=nodes[step.to],portal=pos.floor!==destination.floor;
        segment={...step,from:{...pos},portal,length:portal?70:distance(pos,destination),done:0};
        // During a floor crossing, stopping leaves us at the source landing.
        if(!portal)edge=[...step.edge];
      }
      const s=segment,destination=nodes[s.to],take=Math.min(budget,s.length-s.done);
      budget-=take;s.done+=take;
      const fraction=s.length<.001?1:s.done/s.length;
      if(!s.portal)pos={x:s.from.x+(destination.x-s.from.x)*fraction,y:s.from.y+(destination.y-s.from.y)*fraction,floor:s.from.floor};
      if(fraction>=1){pos={...destination};edge=[s.to,s.to];segment=null;}
    }
    return {};
  }
  return {travel,stop,tick,snapshot:()=>({pos:{...pos},edge:[...edge],target,moving,
    direction:segment&&!segment.portal?{x:nodes[segment.to].x-pos.x,y:nodes[segment.to].y-pos.y}:{x:0,y:0},
    crossing:!!segment?.portal})};
}
