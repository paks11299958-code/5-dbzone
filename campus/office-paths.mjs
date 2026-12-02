export const floors = {
  0: {title:'사옥과 앞마당',rooms:[]},
  1: {title:'안내와 운영', rooms:[
    {id:'shop', name:'쇼핑몰운영팀', spot:'upperLeft', lx:28, ly:20, description:'상품을 촬영하고 쇼핑몰 운영을 준비하는 공간입니다.'},
    {id:'distribution', name:'유통지원팀', spot:'upperRight', lx:68, ly:19, description:'상품 포장과 배송 준비를 지원하는 공간입니다.'},
    {id:'reception', name:'안내', spot:'lowerLeft', lx:21, ly:46, description:'디비존 방문 안내와 인공지능 상담을 시작하는 곳입니다.'},
    {id:'lounge1', name:'휴게실', spot:'lowerRight', lx:78, ly:49, description:'1층 직원과 방문자가 잠시 쉬어 가는 공간입니다.'}]},
  2: {title:'기술개발 사무실', rooms:[
    {id:'server', name:'서버관리팀', spot:'upperLeft', lx:28, ly:20, description:'서버 상태를 살피고 안정적인 운영을 지원하는 공간입니다.'},
    {id:'ai', name:'인공지능개발팀', spot:'upperRight', lx:68, ly:19, description:'개발자들이 아이디어를 나누고 인공지능을 개발하는 공간입니다.'},
    {id:'oracle', name:'오라클팀', spot:'lowerLeft', lx:21, ly:46, description:'데이터베이스를 관리하고 기술 지원을 준비하는 공간입니다.'},
    {id:'lounge2', name:'휴게실', spot:'lowerRight', lx:78, ly:49, description:'업무 공간과 이어진 휴게실에서 잠시 쉬어 갑니다.'}]},
  3: {title:'대표실과 정원', rooms:[
    {id:'director', name:'대표실', spot:'upperLeft', lx:28, ly:20, description:'방문자를 맞이하고 이야기를 나누는 대표실입니다.'},
    {id:'meeting', name:'회의 공간', spot:'upperRight', lx:68, ly:19, description:'대표실과 연결된 소규모 회의 공간입니다.'},
    {id:'lounge3', name:'휴게실', spot:'lowerLeft', lx:21, ly:46, description:'커피와 함께 편하게 쉴 수 있는 3층 휴게실입니다.'},
    {id:'roof', name:'옥상 정원', spot:'lowerRight', lx:78, ly:49, description:'사무실에서 이어지는 햇빛과 초록의 정원입니다.'}]}
};

export const nodes = {}, edges = {};
const coordinates = {entry:[500,870], lower:[500,800], middle:[480,700], center:[490,620], junction:[500,550],
  upperLeft:[465,465], upperRight:[550,505], lowerLeft:[445,680], lowerRight:[535,755],
  stairApproach:[610,490], stairCorner:[750,450], stairLanding:[840,425], stairBase:[890,465], stairTop:[965,285]};
const links = [['entry','lower'],['lower','middle'],['lower','lowerRight'],['middle','lowerLeft'],
  ['middle','center'],['center','junction'],['junction','upperLeft'],['junction','upperRight'],
  ['upperRight','stairApproach'],['stairApproach','stairCorner'],['stairCorner','stairLanding'],['stairLanding','stairBase'],['stairBase','stairTop']];
function link(a,b){edges[a].push(b);edges[b].push(a);}
for (const floor of [1,2,3]) {
  for (const [name,[x,y]] of Object.entries(coordinates)) {
    const id=`f${floor}_${name}`;
    nodes[id]={x:floor===3&&name==='lowerRight'?515:x,y,floor};edges[id]=[];
  }
  for (const [a,b] of links) link(`f${floor}_${a}`,`f${floor}_${b}`);
  for (const room of floors[floor].rooms) {room.floor=floor;room.target=`f${floor}_${room.spot}`;}
}
link('f1_stairTop','f2_stairBase');link('f2_stairTop','f3_stairBase');
nodes.f0_entry={x:423,y:820,floor:0};edges.f0_entry=[];
nodes.f0_garden={x:423,y:930,floor:0};edges.f0_garden=[];
link('f0_garden','f0_entry');link('f0_entry','f1_entry');
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const edgeCost=(a,b)=>nodes[a].floor===nodes[b].floor?distance(nodes[a],nodes[b]):70;
export function shortest(from,to){
  if(!nodes[from]||!nodes[to])throw new Error('알 수 없는 목적지');
  const costs={[from]:0},previous={},open=new Set([from]);
  while(open.size){
    const current=[...open].sort((a,b)=>costs[a]-costs[b])[0];open.delete(current);
    if(current===to)break;
    for(const next of edges[current]){const cost=costs[current]+edgeCost(current,next);if(cost<(costs[next]??Infinity)){costs[next]=cost;previous[next]=current;open.add(next);}}
  }
  if(costs[to]===undefined)throw new Error('연결되지 않은 목적지');
  const ids=[to];while(ids[0]!==from)ids.unshift(previous[ids[0]]);
  return {ids,cost:costs[to]};
}
export function routeFrom(pos,edge,target){
  const choices=[...new Set(edge)].map(id=>{const path=shortest(id,target);return {...path,endpoint:id,cost:path.cost+distance(pos,nodes[id])};});
  const best=choices.sort((a,b)=>a.cost-b.cost)[0],steps=[];
  if(distance(pos,nodes[best.endpoint])>.001)steps.push({to:best.endpoint,edge:[...edge]});
  for(let i=1;i<best.ids.length;i++)steps.push({to:best.ids[i],edge:[best.ids[i-1],best.ids[i]]});
  return steps;
}
