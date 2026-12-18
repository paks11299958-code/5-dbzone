// 한국 시간(서울)에 맞춰 사옥 앞마당 조명을 바꾼다: 낮 / 해질녘·새벽 / 밤(가로등 켜짐).
// 미리 보기: 주소 뒤에 ?sky=night | dusk | day
const scene=document.getElementById('viewport');
// 서울 달별 대략 해 뜨는·지는 시각(분)
const SUN=[[465,1065],[440,1095],[405,1125],[365,1150],[330,1175],[310,1195],[325,1190],[350,1160],[375,1120],[400,1075],[430,1045],[455,1035]];
// 그림(1536×1024) 속 조명 자리: [x, y, 종류]
const LIGHTS=[[510,820,'lamp'],[468,885,'lamp'],[843,820,'lamp'],[900,885,'lamp'],[1328,712,'small'],[1347,712,'small'],[1335,935,'small'],[45,890,'small']];
const layer=document.createElement('div');layer.className='sky';layer.setAttribute('aria-hidden','true');
layer.innerHTML='<i class="sky-tint"></i><i class="sky-shade"></i><i class="sky-house"></i><i class="sky-glow"></i>'+LIGHTS.map(([x,y,k])=>`<i class="light ${k}" style="left:${x/15.36}%;top:${y/10.24}%"></i>`).join('');
scene.insertBefore(layer,document.getElementById('destinations'));
function phase(){
 const forced=new URLSearchParams(location.search).get('sky');if(['day','dusk','night'].includes(forced))return forced;
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',month:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 const m=Number(p.hour)*60+Number(p.minute),[rise,set]=SUN[Number(p.month)-1];
 if(m<rise-30||m>set+30)return 'night';
 if(m<rise+40||m>set-40)return 'dusk';
 return 'day';
}
function apply(){document.body.dataset.sky=phase();}
apply();setInterval(apply,60000);

// 휴대전화 세로: 사옥 전체 그림을 화면 절반 이상으로 키우고 옆으로 밀어 볼 수 있게 — 처음엔 건물 가운데를 보여 준다.
const pan=document.getElementById('scenePan');
function centerPan(){if(pan&&pan.scrollWidth>pan.clientWidth)pan.scrollLeft=(pan.scrollWidth-pan.clientWidth)*0.47;}
new MutationObserver(()=>requestAnimationFrame(centerPan)).observe(scene,{attributes:true,attributeFilter:['class']});
addEventListener('load',centerPan);addEventListener('resize',centerPan);requestAnimationFrame(centerPan);
