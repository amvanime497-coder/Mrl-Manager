import {COACHES} from './coaches';
import {Team,Hero,HEROES,ovr,ACTIVE_MAP} from './data';
export const TACTICS=['1-3-1: tekan lane samping','1-2-2: standar','4-1: split push','Ambush: sembunyi di semak','Invade: curi buff lawan','Protect Gold: jaga marksman','Fast push: incar turret','Objektif: fokus Turtle & Lord'];
export type Ev={min:number;side:number;type:'farm'|'jungle'|'gank'|'fight'|'turtle'|'lord'|'lordPush'|'lordDefense'|'turret'|'base';text:string;lane:number;kills:number[];towers:number[];game?:number;pushIndex?:number;streak?:string;ambush?:boolean;who?:number[];duel?:boolean;victim?:number;also?:{text:string;lane:number;who:number};st?:{gold:number[];lv:number[];dead:number[];buff:number[];form:number[]}};
export type Result={need?:number;maps?:number[];winner:number;events:Ev[];mvp:string;gameScores?:number[][];pts?:Record<string,number>};
export const autoPick=(taken:number[],role:number)=>{const choices=HEROES.map((h,i)=>({h,i})).filter(x=>x.h.role===role&&!taken.includes(x.i));return (choices.sort((a,b)=>b.h.power-a.h.power)[0]??{i:0}).i};
import {teamEdge,laneEdge,PLAN} from './lanes';
export const counters=(a:Hero,b:Hero)=>(a.cls+1)%5===b.cls;
export function simulate(a:Team,b:Team,picks:number[][]=[],tactic=[0,0],rnd=Math.random,changes:{min:number;t:number}[]=[]):Result{
 if(!picks.length){const taken:number[]=[];picks=[[],[]];for(let role=0;role<5;role++)for(let side=0;side<2;side++){const h=autoPick(taken,role);taken.push(h);picks[side].push(h)}}
 const T=[a,b],events:Ev[]=[],kills=[0,0],towers=[9,9],laneTowers=[[3,3,3],[3,3,3]],gold=[0,0],score:Record<string,number>={};
 const lineup=(side:number)=>T[side].players.slice(0,5);
 const jungler=(side:number)=>lineup(side).find(p=>p.role==='Jungler')??lineup(side)[1];
 // Taktik tim kita bisa diganti di tengah game (scrim).
 const tc=(side:number,m:number)=>(side===0?changes.filter(c=>c.min<=m).pop()?.t:undefined)??tactic[side];
 // Comeback hanya mungkin di sebagian kecil game.
 const canEpic=false; // comeback hanya lewat undian saat turret sisa 4
 const teamRating=(side:number)=>{const ps=lineup(side),avg=ps.reduce((v,p)=>v+ovr(p),0)/5;const roles=ps.filter(p=>['EXP','Jungler','Mid','Gold','Roamer'].includes(p.role)).length;return avg+(roles===5?1.3:-1.5)+(COACHES[T[side].coach??0]?.boost??0)+(T[side].bonus??0)};
 const strength=(side:number,min:number)=>{let v=teamRating(side)+teamEdge(T,picks,side,min);lineup(side).forEach((p,i)=>{const h=HEROES[picks[side][i]??autoPick([],i)];v+=(h.power-80)*.075+((p.cond??90)-90)*.035+((p.morale??70)-70)*.025;if(picks[1-side]?.some(j=>counters(h,HEROES[j])))v+=.35});const t=tc(side,min);if(canEpic&&min>=14&&kills[1-side]-kills[side]>=8)v+=1.5;if(t===0)v+=min>=8?.8:0;if(t===2)v+=min<12?-.5:1.2;if(t===3)v+=min<14?1.2:-.6;const pl:number[]=(T[side] as any).plan??[];v+=(pl[0]??0)*.6+(pl[4]??0)*.6;if(min<=10)v+=(pl[1]??0)*1.2;if(lordCount>0)v+=(pl[2]??0)*1.2;if(kills[1-side]>kills[side])v+=(pl[3]??0)*1.2;v+=Math.max(0,towers[1-side]-towers[side])*1.3;return v+gold[side]*.012+(power(side)-power(1-side))*.6};
 const duel=(min:number,bonus=[0,0])=>{const d=(strength(0,min)+bonus[0])-(strength(1,min)+bonus[1]);const chance=Math.max(.12,Math.min(.88,1/(1+Math.exp(-d/13))));return rnd()<chance?0:1};
 // Perintah dari ruang ganti untuk tim kita (side 0).
 const orders:string[]=(a as any).orders??[],has=(x:string)=>orders.includes(x),said=new Set<string>();
 const NOTE:Record<string,[Ev['type'],string]>={lord:['lord','kumpul di pit Lord'],turtle:['turtle','rotasi ambil Turtle'],guard:['gank','Roamer menjaga teman'],ambush:['gank','menyergap dari semak'],kill:['fight','kejar kill'],farm:['jungle','farming camp'],base:['base','langsung hancurkan base']};
 const lanes=['EXP','Mid','Gold'];let min=1,lordCount=0,comeback=false;
 // Durasi diacak 14-30 menit. Kalau kekuatan tim jomplang, game cenderung lebih cepat.
 let duration=19+Math.floor(rnd()*12);
 if(Math.abs(teamRating(0)-teamRating(1))>4&&rnd()<.5)duration=Math.max(19,duration-5);
 // Fase pengepungan: war penentu, turret jatuh satu per satu (jeda 2 menit), lalu base.
 const siegeStart=duration-7;
 // Turret jatuh satu per satu. Pemenang wajib menghabiskan 9 turret sebelum base.
 let lordBy=-1;
 const spread=(n:number,from:number,to:number)=>[...Array(n)].map((_,i)=>from+Math.round(i*(to-from)/Math.max(1,n-1)));
 // Turret direbut lewat war: tim yang menang duel yang menghancurkan.
 const slots=spread(6+Math.floor(rnd()*5),3,siegeStart-1);
 const breakTurret=(s:number,want=-1)=>{const e=1-s,max=Math.max(...laneTowers[e]);if(max<=0)return -1;
  const open=[0,1,2].filter(i=>laneTowers[e][i]===max),l=open.includes(want)?want:open[Math.floor(rnd()*open.length)],tier=3-max,lord=lordBy===s;if(lord)lordBy=-1;
  laneTowers[e][l]--;towers[e]--;gold[s]+=1.7;for(let r=0;r<5;r++)G[s*5+r]+=150;
  add(s,lord?'lordPush':'turret',`${lord?'Lord dan ':''}${T[s].name} menghancurkan turret ${['outer','inner','base'][tier]} di ${lanes[l]} lane`,l,{pushIndex:tier});return l};
 // Status per hero: gold, level, respawn, buff, ultimate.
 const G=Array(10).fill(300),XP=Array(10).fill(1),back=Array(10).fill(0),buff=Array(10).fill(0),ult=Array(10).fill(0),press=[[0,0,0],[0,0,0]];
 const dead=(i:number)=>back[i]>min,level=(i:number)=>Math.min(15,Math.floor(XP[i]));
 const power=(s:number)=>[0,1,2,3,4].reduce((v,r)=>{const i=s*5+r;return v+(dead(i)?-2.5:G[i]/2600+level(i)*.12+(buff[i]>min?.8:0))},0);
 const add=(side:number,type:Ev['type'],text:string,lane:number,extra:Partial<Ev>={})=>{const k=side===0?orders.find(o=>NOTE[o]?.[0]===type&&!said.has(o)):undefined;if(k){said.add(k);text=`Sesuai instruksi (${NOTE[k][1]}): ${text}`}if(kills[0]+kills[1]>0&&!events.some(v=>v.kills[0]+v.kills[1]>0)){extra={...extra,streak:'FIRST BLOOD'};text=`FIRST BLOOD untuk ${T[side].name}! ${text}`}if(extra.who)extra={...extra,who:extra.who.filter(i=>!dead(i))};
  if(extra.victim!==undefined){const v=extra.victim,killer=extra.who?.find(i=>Math.floor(i/5)===side)??side*5+1;G[killer]+=300;XP[killer]+=.4;back[v]=min+(min>=12?2:1);buff[v]=0}
  if(type==='fight'||type==='lord'){const u=extra.who?.find(i=>!dead(i)&&i!==extra.victim&&level(i)>=4&&ult[i]<=min&&HEROES[picks[Math.floor(i/5)][i%5]].name!=='Dora');if(u!==undefined){ult[u]=min+2;text+=` ${HEROES[picks[Math.floor(u/5)][u%5]].name} mengeluarkan Ultimate!`}}
  const st={gold:G.map(Math.round),lv:XP.map((_,i)=>level(i)),dead:back.map((_,i)=>dead(i)?i:-1).filter(i=>i>=0),buff:buff.map((b,i)=>b>min?i:-1).filter(i=>i>=0),form:[tc(0,min),tc(1,min)]};
  events.push({st,min,side,type,text,lane,kills:[...kills],towers:[...towers],...extra})};
 // Turret outer baru bisa jatuh menit 4, inner menit 8, base turret menit 12.
 const unlock=[4,8,12];
 // Tiap role punya tugas sendiri, bobotnya mengikuti strategi masing-masing tim.
 // Index peran: 0 EXP, 1 Jungler, 2 Mid, 3 Gold, 4 Roamer.
 const who=(side:number,...r:number[])=>r.map(x=>side*5+x),nm=(side:number,r:number)=>`${lineup(side)[r].name} (${HEROES[picks[side][r]].name})`;
 const pt=(p:number,v:number)=>{const n=lineup(Math.floor(p/5))[p%5].name;score[n]=(score[n]||0)+v};
 const kill=(s:number,killer:number,dead:number)=>{kills[s]++;gold[s]+=1;pt(s*5+killer,2);return {victim:(1-s)*5+dead}};
 while(min<siegeStart){
  for(let i=0;i<10;i++)if(!dead(i)){const r=i%5;G[i]+=[520,620,480,700,300][r];XP[i]+=r===4?.6:r===3?.75:.85}
  const before=events.length;
  const s=duel(min),e=1-s,t=tc(s,min),late=min>=12,lane=Math.floor(rnd()*3);
  // [farm jungle, curi buff, gold farm, mid rotasi, roam jaga gold, duel 1v1, solo push, gank, war]
  const w=[3,1,late?0:2,2,1.5,1.2,1,1.5,late?2.5:.6];
  if(t===0){w[6]+=1;w[7]+=1}if(t===2)w[6]+=3;if(t===3)w[7]+=3;if(t===4){w[1]+=4;w[7]+=1}if(t===5){w[4]+=3;w[2]*=1.6}if(t===6)w[6]+=3;if(t===7)w[8]+=1.5;
  // Unggul lane: gold tambahan. Instruksi memengaruhi keputusan menit ini.
  [0,2,3].forEach(l=>{if(laneEdge(T,picks,l,min)*(s?-1:1)>3){G[s*5+l]+=25;gold[s]+=.04}});
  if(T[s].name===PLAN.team){if(PLAN.style===0){w[7]+=2;w[8]+=1}if(PLAN.style===2){w[0]+=2;w[2]+=2;w[8]*=.6}if(PLAN.gold===2)w[6]+=2}
  if(gold[e]-gold[s]>6){w[8]*=.5;w[0]+=1}
  let r=rnd()*w.reduce((a,b)=>a+b,0),act=w.findIndex(v=>(r-=v)<0);if(min<3)act=[0,2,3,0][Math.floor(rnd()*4)];
  const need=[[1],[1],[3],[2,4],[3,4],[],[0],[1,4],[]][act];if(need.some(x=>dead(s*5+x)))act=-1;
  const turtle=min>=2&&min<=10&&min%(t===7?3:4)===2,lordTime=late&&min%(t===7?3:4)===0;
  if(turtle){const L=dead(1)!==dead(6)?(dead(1)?1:0):duel(min,[has('turtle')?12:0,has('noturtle')?12:0]),expIn=tc(L,min)!==2&&rnd()<.5;gold[L]+=1.8;
   add(L,'turtle',`${nm(L,1)}, Mid, dan Roamer ${T[L].name} mengamankan Turtle. EXP ${expIn?'ikut membantu':'tetap di lane'}, Gold tetap farming`,1,{who:[...who(L,1,2,4,...(expIn?[0]:[])),...who(1-L,1,4)]})}
  else if(lordTime){lordCount++;const L=dead(1)!==dead(6)?(dead(1)?1:0):has('lord')?duel(min,[14,0]):has('skiplord')?duel(min,[0,14]):duel(min),E=1-L,split=tc(E,min)===2||tc(E,min)===6;gold[L]+=2.5;
   const join=who(L,0,1,2,3,4),def=who(E,...(split?[1,2,3,4]:[0,1,2,3,4]));
   add(L,'lord',`${T[L].name} merebut Lord${split?`, sementara EXP ${T[E].name} memilih tidak ikut`:''}`,1,{who:[...join,...def]});
   if(split){pt(E*5,2);if(towers[L]>4){const old=lordBy;lordBy=-1;breakTurret(E);lordBy=old}}
   if(duel(min,[1.8,1.8])!==L)add(E,'lordDefense',`${T[E].name} membersihkan Lord sebelum sempat push`,1,{who:[...def,...join]});else lordBy=L}
  else if(act<0){const r=[0,1,2,3,4].find(x=>!dead(s*5+x))??0;add(s,'farm',`${T[s].name} bermain aman menunggu rekan respawn`,lane,{who:[s*5+r]})}
  else if(act===0){buff[s*5+1]=min+3;G[s*5+1]+=250*(ACTIVE_MAP.id===0&&min>=3&&(min*60)%180<30?1.15:1);gold[s]+=1.1*(ACTIVE_MAP.id===0&&min>=3&&(min*60)%180<30?1.15:1);pt(s*5+1,.5);add(s,'jungle',`${nm(s,1)} farming ${rnd()<.5?'Red Buff':'Purple Buff'} sambil mencari peluang kill`,lane,{who:who(s,1)})}
  else if(act===1){buff[s*5+1]=min+3;buff[e*5+1]=0;G[s*5+1]+=400*(ACTIVE_MAP.id===0&&min>=3&&(min*60)%180<30?1.15:1);gold[s]+=1.4*(ACTIVE_MAP.id===0&&min>=3&&(min*60)%180<30?1.15:1);const dead=rnd()<.35;add(s,'jungle',`${nm(s,1)} mencuri ${rnd()<.5?'Red Buff':'Purple Buff'} milik ${T[e].name}${dead?` dan menumbangkan ${nm(e,1)}`:''}`,lane,{who:who(s,1,4),...(dead?kill(s,1,1):{})})}
  else if(act===2){gold[s]+=1;pt(s*5+3,.6);add(s,'farm',`${nm(s,3)} fokus last hit minion di Gold lane`,2,{who:who(s,3)})}
  else if(act===3){const ok=rnd()<.55;add(s,ok?'gank':'farm',`${nm(s,2)} membersihkan wave mid dulu, lalu menyusul Roamer${ok?' dan dapat kill':' membuka map'}`,lane,{who:who(s,2,4),...(ok?kill(s,2,lane===1?2:lane===2?3:0):{})})}
  else if(act===4){const ok=rnd()<.4;add(s,ok?'gank':'farm',`${nm(s,4)} menjaga ${nm(s,3)}${ok?` dan membalikkan gank ${nm(e,1)}`:' dari ancaman gank'}`,2,{who:[...who(s,3,4),...(ok?who(e,1):[])],...(ok?kill(s,3,1):{})})}
  else if(act===5){let p=rnd()<.6?0:rnd()<.5?2:3;p=[p,0,2,3].find(x=>!dead(s*5+x)&&!dead(e*5+x))??p;const l=p===0?0:p===2?1:2;add(s,'gank',`BY ONE! ${nm(s,p)} mengalahkan ${nm(e,p)}`,l,{duel:true,who:[s*5+p,e*5+p],...kill(s,p,p)})}
  else if(act===6){pt(s*5,1);gold[s]+=.8;if(min>=5&&towers[e]>3&&rnd()<(t===6?.6:.35))breakTurret(s);else add(s,'farm',`${nm(s,0)} push sendirian, mendorong wave sampai turret`,0,{who:who(s,0)})}
  else if(act===7){const amb=t===3&&rnd()<.7,d=lane===0?0:lane===1?2:3;add(s,'gank',`${amb?'AMBUSH! ':''}${nm(s,1)} dan ${nm(s,4)} menculik ${nm(e,d)}`,lane,{ambush:amb,who:[...who(s,1,4),e*5+d],...kill(s,1,d)})}
  else{const epic=canEpic&&!comeback&&late&&kills[e]-kills[s]>=8;if(epic){comeback=true;gold[s]+=8}
   const x=rnd(),k=epic?4:x<.03?5:x<.1?4:x<.25?3:x<.55?2:1,p=[1,3,2,0][Math.floor(rnd()*4)],streak=['','','DOUBLE KILL','TRIPLE KILL','MANIAC','SAVAGE'][k];
   kills[s]+=k;kills[e]+=Math.floor(rnd()*2);gold[s]+=1.5;pt(s*5+p,k*2);const join=late?[0,1,2,3,4]:[0,1,2,4];
   add(s,'fight',`${epic?'EPIC COMEBACK! ':''}${streak?streak+'! ':''}${nm(s,p)} mengamuk di war ${lanes[lane]} lane${late?'':', Gold masih farming'}`,lane,{streak:epic?'EPIC COMEBACK':streak,who:[...who(s,...join),...who(e,...join)],victim:e*5+p})}
  // Di saat bersamaan: satu hero lain mendorong wave. Tiga wave berturut-turut bisa merobohkan turret.
  const main=events[before],side2=rnd()<.6?e:s,style=tc(side2,min);
  const free=(style===2?[0,3,2]:style===5?[3,0,2]:[0,3,2].sort(()=>rnd()-.5)).map(r=>side2*5+r).find(i=>!dead(i)&&!main?.who?.includes(i));
  if(main&&free!==undefined){const r=free%5,l=r===0?0:r===3?2:1;G[free]+=250;press[side2][l]+=style===6||style===2?2:1;press[1-side2][l]=Math.max(0,press[1-side2][l]-1);
   main.also={who:free,lane:l,text:`Bersamaan: ${nm(side2,r)} mendorong wave ${lanes[l]} lane`};
   if(press[side2][l]>=4&&min>=4&&towers[1-side2]>4){press[side2][l]=0;breakTurret(side2,l)}}
  min++;
 }
 back.fill(0);let w=towers[0]===towers[1]?duel(siegeStart):towers[0]>towers[1]?0:1,e=1-w,l=Math.floor(rnd()*3);min=siegeStart;
 const five=(x:number)=>[0,1,2,3,4].map(r=>x*5+r),both=()=>[...five(0),...five(1)];
 kills[w]+=3;kills[e]+=Math.floor(rnd()*2);gold[w]+=2;
 if(w===0){if(has('kill'))kills[0]+=5;if(has('farm')){gold[0]+=3;duration+=3}if(has('base'))duration=Math.max(siegeStart+3,duration-3)}
 add(w,'fight',`WAR PENENTUAN! ${T[w].name} memenangkan team fight dan mulai mengepung ${lanes[l]} lane`,l);
 // Perlawanan sengit: sekali per game, saat tim terdesak tinggal maksimal 4 turret.
 // Turret direbut balik satu per satu. Hanya sekitar 10% yang berhasil sampai menang.
 let waves=0,fought=false;
 while(towers[e]>0){
  min=Math.min(duration-1,min+(waves%2));
  if(!fought&&towers[e]<=4){fought=true;
   const win=rnd()<.1,target=win?towers[w]:Math.min(towers[w]-1,2+Math.floor(rnd()*4));
   for(let k=0;k<target;k++){min=Math.min(duration-1,min+(k%2));kills[e]+=2;
    add(e,'fight',`${k?'War sengit':'PERLAWANAN'}! ${T[e].name} menang war dan balik menekan turret ${T[w].name}`,l,{who:both(),victim:w*5+Math.floor(rnd()*4)});
    const n=events.length;l=breakTurret(e);if(events.length>n)events[n].who=[...five(e),w*5+2,w*5+4];
    if(k%2===1&&k<target-1){kills[w]+=1;add(w,'fight',`${T[w].name} membalas, war makin sengit di ${lanes[Math.max(0,l)]} lane`,Math.max(0,l),{who:both(),victim:e*5+Math.floor(rnd()*4)})}
    back.fill(0)}
   if(win){[w,e]=[e,w];break}
   kills[w]+=3;add(w,'fight',`${T[e].name} belum cukup kuat! ${T[w].name} memenangkan war dan kembali menyerang`,Math.max(0,l),{who:both(),victim:e*5+1});l=Math.max(0,l)}
  const n=events.length;l=breakTurret(w);if(events.length>n)events[n].who=[...five(w),e*5+2,e*5+4];waves++;
 }
 const star=lineup(w)[Math.floor(rnd()*5)];score[star.name]=(score[star.name]||0)+3;
 min=duration;
 add(w,'base',`${T[w].name} menghancurkan base lawan di menit ${duration}!`,l);
 return {winner:w,events,mvp:[...lineup(w)].sort((x,y)=>(score[y.name]||0)-(score[x.name]||0))[0].name,pts:score};
}
export const sumPts=(games:Result[])=>games.reduce((t,g)=>{Object.entries(g.pts??{}).forEach(([k,v])=>t[k]=(t[k]??0)+v);return t},{} as Record<string,number>);
// Liga BO3; semifinal dan final atas/bawah BO5; grand final BO7.
export const SERIES={need:2};
export const needFor=(l='')=>/grand/i.test(l)?4:/semi|upper|lower|atas|bawah/i.test(l)?3:2;
export function simulateBO3(a:Team,b:Team,picks:number[][]=[],tactic=[0,0],rnd=Math.random,need=SERIES.need):Result{
 const games:Result[]=[],base=Math.floor(Math.random()*4),maps:number[]=[];let wins=[0,0];for(let g=0;g<need*2-1&&Math.max(...wins)<need;g++){maps.push((base+g)%4);if(need>2)ACTIVE_MAP.id=maps[g];const r=simulate(a,b,g===0?picks:[],tactic,rnd);games.push(r);wins[r.winner]++}
 const last=games[games.length-1],winner=wins[0]>wins[1]?0:1;const all=games.flatMap((g,i)=>g.events.map(e=>({...e,game:i+1,min:e.min})));return {winner,need,maps:need>2?maps:undefined,pts:sumPts(games),events:all,mvp:last.mvp,gameScores:games.map(g=>[g.winner===0?1:0,g.winner===1?1:0])};
}
export const rounds=(n:number)=>n%2?n:n-1;
export const weeks=(n:number)=>rounds(n)*2;
export const stages=(n:number)=>n<6?['Semifinal','Grand final']:['Play-in','Upper semifinal','Lower semifinal','Upper final','Lower final','Grand final'];
export function schedule(n:number):number[][][]{const ids=[...Array(n+n%2).keys()];return [...Array(rounds(n))].map(()=>{const w=[...Array(ids.length/2)].map((_,i)=>[ids[i],ids[ids.length-1-i]]).filter(f=>f.every(x=>x<n));ids.splice(1,0,ids.pop()!);return w})}
export type Game={week:number;a:number;b:number;winner:number;score:number[]};
export function standings(n:number,games:Game[]){const t=[...Array(n)].map((_,id)=>({id,w:0,l:0,diff:0}));games.filter(g=>g.week<weeks(n)).forEach(g=>[g.a,g.b].forEach((id,s)=>{g.winner===id?t[id].w++:t[id].l++;t[id].diff+=g.score[s]-g.score[1-s]}));return t.sort((x,y)=>y.w-x.w||y.diff-x.diff)}
export function fixtures(week:number,games:Game[],n:number):number[][]{const W=weeks(n),k=week-W;if(k<0){const all=schedule(n);return all[week%all.length]}
 const s=standings(n,games).map(t=>t.id),g=(x:number)=>games.filter(m=>m.week===W+x),win=(x:number,i=0)=>g(x)[i].winner,lose=(x:number,i=0)=>g(x)[i].a+g(x)[i].b-g(x)[i].winner;
 if(n<6)return k===0?[[s[0],s[3]],[s[1],s[2]]]:k===1?[[win(0,0),win(0,1)]]:[];
 const f=[()=>[[s[2],s[5]],[s[3],s[4]]],()=>[[s[0],win(0,1)],[s[1],win(0,0)]],()=>[[lose(1,0),lose(1,1)]],()=>[[win(1,0),win(1,1)]],()=>[[lose(3),win(2)]],()=>[[win(3),win(4)]]];return f[k]?.()??[]}
