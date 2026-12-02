export const halls={1:780,2:553,3:347};
export const rooms=[
{id:'shop',name:'쇼핑몰운영팀',floor:1,x:285,labelY:612,description:'상품 촬영과 쇼핑몰 운영을 준비하는 공간입니다.'},
{id:'reception',name:'안내',floor:1,x:650,labelY:612,description:'디비존 방문 안내와 인공지능 상담을 시작하는 곳입니다. 서비스와 기술 지원에 대해 물어보세요.'},
{id:'distribution',name:'유통지원팀',floor:1,x:930,labelY:612,description:'상품 포장과 유통 지원 업무를 만나는 공간입니다.'},
{id:'lounge1',name:'휴게실',floor:1,x:1180,labelY:612,description:'1층에서 잠시 쉬어 가는 공간입니다.'},
{id:'server',name:'서버관리팀',floor:2,x:285,labelY:407,description:'서버 운영과 점검 업무를 만나는 공간입니다.'},
{id:'ai',name:'인공지능개발팀',floor:2,x:650,labelY:407,description:'아이디어를 나누고 인공지능을 개발하는 공간입니다.'},
{id:'oracle',name:'오라클팀',floor:2,x:930,labelY:407,description:'데이터베이스를 다루는 팀의 공간입니다.'},
{id:'lounge2',name:'휴게실',floor:2,x:1180,labelY:407,description:'2층에서 대화하며 쉬는 공간입니다.'},
{id:'director',name:'대표실',floor:3,x:400,labelY:188,description:'방문자를 맞이하고 함께 이야기하는 대표실입니다.'},
{id:'lounge3',name:'휴게실',floor:3,x:650,labelY:188,description:'3층에서 편하게 쉬는 공간입니다.'},
{id:'roof',name:'옥상 정원',floor:3,x:1040,labelY:188,description:'햇빛과 초록을 즐기는 사옥의 옥상 정원입니다.'}];
export const nodes={},edges={};
const add=(id,x,y,floor)=>{nodes[id]={x,y,floor};edges[id]=[];};
const link=(a,b)=>{edges[a].push(b);edges[b].push(a);};
const xs=[180,285,400,520,650,780,930,1040,1180,1295];
for(let floor=1;floor<=3;floor++){xs.forEach((x,i)=>{const id=`f${floor}_${x}`;add(id,x,halls[floor],floor);if(i)link(`f${floor}_${xs[i-1]}`,id);});}
add('garden',650,952,0);add('entry',650,840,0);link('garden','entry');link('entry','f1_650');
add('s1',1430,750,1);add('s12',1325,650,1.5);add('s2',1430,555,2);add('s23',1325,460,2.5);add('s3',1430,360,3);
link('f1_1295','s1');link('s1','s12');link('s12','s2');link('s2','f2_1295');link('s2','s23');link('s23','s3');link('s3','f3_1295');
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function shortest(from,to){const cost={[from]:0},prev={},open=new Set([from]);while(open.size){const cur=[...open].sort((a,b)=>cost[a]-cost[b])[0];open.delete(cur);if(cur===to)break;for(const next of edges[cur]){const d=cost[cur]+distance(nodes[cur],nodes[next]);if(d<(cost[next]??Infinity)){cost[next]=d;prev[next]=cur;open.add(next);}}}if(cost[to]===undefined)throw Error('연결되지 않은 목적지');const ids=[to];while(ids[0]!==from)ids.unshift(prev[ids[0]]);return {ids,cost:cost[to]};}
export function routeFrom(pos,edge,target){const options=[...new Set(edge)].map(id=>{const path=shortest(id,target);return {...path,cost:path.cost+distance(pos,nodes[id]),endpoint:id};}).sort((a,b)=>a.cost-b.cost);const best=options[0];const steps=[];if(distance(pos,nodes[best.endpoint])>.01)steps.push({to:best.endpoint,edge:[...edge]});for(let i=1;i<best.ids.length;i++)steps.push({to:best.ids[i],edge:[best.ids[i-1],best.ids[i]]});return steps;}
