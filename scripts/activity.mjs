import {writeFileSync,readFileSync} from 'node:fs';
const user='YiShang-1111', repos=['WindLetters',user],day=86400000,offset=8*3600000;
const local=t=>Math.floor((t+offset)/day);
const date=d=>new Date(d*day).toISOString().slice(0,10);
const sample=process.argv.includes('--sample');
const today=local(sample?Date.parse('2026-12-25T02:00Z'):Date.now());
const begin=today-175-new Date(today*day).getUTCDay();
const days=Array(182).fill(0);
let totals=[];
for(const repo of repos){
 let list=[];
 if(sample)list=JSON.parse(readFileSync('scripts/sample.json'))[repo];
 else for(let page=1;;page++){
  const url=new URL('https://api.github.com/repos/'+user+'/'+repo+'/commits');
  url.search=new URLSearchParams({author:user,since:new Date(begin*day-offset).toISOString(),per_page:100,page});
  const res=await fetch(url,{headers:{Accept:'application/vnd.github+json'}});
  if(!res.ok)throw Error(repo+' '+res.status);
  const commits=await res.json();
  list.push(...commits.map(c=>c.commit.author.date));
  if(commits.length<100)break;
 }
 let count=0;
 for(const t of list){const d=local(Date.parse(t));if(d>=begin&&d<=today){days[d-begin]++;count++}}
 totals.push(count);
}
const points=[],colors=['#30385b','#6959ab','#8e78df','#c1afff','#ffce93'];
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 336" width="780" height="336"><title>YiShang · '+date(begin)+' — '+date(today)+'</title><rect width="780" height="336" fill="#161f3c" rx="16"/>';
function text(x,y,s,size,color='#fff1d9'){svg+='<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-family="sans-serif">'+s+'</text>'}
for(const [i,label] of ['WindLetters','Profile','Active days'].entries()){
 text(32+i*250,39,label,22,'#c8c8ed');text(32+i*250,83,totals[i]??days.filter(Boolean).length,36);
}
for(let x=0;x<26;x++)for(let j=0;j<7;j++){
 const y=x%2?6-j:j,n=x*7+y,v=days[n],px=33+28*x,py=103+27*y;
 if(n+begin>today)continue;
 points.push([px,py]);
 svg+='<rect x="'+px+'" y="'+py+'" width="20" height="20" rx="5" fill="'+colors[Math.min(v,4)]+'"><title>'+date(begin+n)+' · '+v+'</title>';
 if(v)svg+='<animate attributeName="opacity" values="1;.2;1" dur="1.8s" begin="'+(points.length-1)*.09+'s" repeatCount="1"/>';
 svg+='</rect>';
}
const route=points.concat(points.slice(1,-1).reverse());
for(let i=6;i>=0;i--){
 const coords=route.map((_,j)=>route[(j+route.length-i)%route.length]);coords.push(coords[0]);
 svg+='<rect transform="translate('+coords[0].join(' ')+')" width="20" height="20" rx="7" fill="'+(i?'#b7abff':'#ffdfad')+'" opacity="'+(1-i*.105)+'"><animateTransform attributeName="transform" type="translate" values="'+coords.map(v=>v.join(' ')).join(';')+'" dur="'+route.length*.09+'s" repeatCount="indefinite"/></rect>';
}
text(32,316,date(begin)+'   —   '+date(today),19,'#c8c8ed');text(574,316,'26 WEEKS',18,'#c8c8ed');
writeFileSync('assets/activity.svg',svg+'</svg>');
