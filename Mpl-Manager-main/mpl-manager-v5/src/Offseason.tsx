// Akhir musim: permintaan pemain, pendaftaran, trial, dan seleksi.
import {useState} from 'react';
import {Team,Player,ROLES,ovr,makeTeams} from './data';
import {Result,sumPts} from './engine';
import {rookie,wage,sellValue,freshName} from './manage';
import Watch from './Watch';

export type Req={name:string;type:'gaji'|'jual'|'loan'};
export type Off={season:number;requests:Req[];freed:number;taken:number;applicants?:Player[];pts?:Record<string,number>};
const pick=<T,>(a:T[])=>a[Math.floor(Math.random()*a.length)];

// Tidak tiap musim: sekitar separuh musim tidak ada permintaan sama sekali.
export function newOff(c:any):Off{
 const ps:Player[]=c.teams[c.me].players.filter((p:Player)=>!p.name.startsWith('Akademi')),requests:Req[]=[];
 const n=Math.random()<.5?0:Math.random()<.8?1:2;
 while(requests.length<n){const p=pick(ps);if(!requests.some(r=>r.name===p.name))requests.push({name:p.name,type:pick(['gaji','jual','loan'] as const)})}
 return {season:c.season,requests,freed:0,taken:0}}

// Keluarkan pemain; cadangan se-role naik, kalau tidak ada diisi pemain akademi.
export function release(players:Player[],name:string){const ps=[...players],i=ps.findIndex(p=>p.name===name),role=ps[i].role;
 const b=ps.findIndex((p,k)=>k>=5&&k!==i&&p.role===role);
 if(i>=5)ps.splice(i,1);else if(b>=0){ps[i]=ps[b];ps.splice(b,1)}
 else ps[i]={...rookie(role,52,17),name:`Akademi ${role}`};
 return ps}

// Perbaikan save lama: kembalikan nama acak ke nama roster asli.
const RANDOM=/^\w+ "\w+\d\d"$/;
export function fixNames<T extends {league:string;me:number;teams:Team[]}>(c:T):T{
 const original=makeTeams(c.league),used=new Set(c.teams.flatMap(t=>t.players.map(p=>p.name)));
 return {...c,teams:c.teams.map(t=>({...t,players:t.players.map(p=>{if(!RANDOM.test(p.name))return p;
  const list=original.find(o=>o.name===t.name)?.players??[],q=list.find(q=>q.role===p.role&&!used.has(q.name));
  const name=q?q.name:freshName(used);used.add(name);return q?{...q,years:2,salary:wage(q)}:{...p,name}})}))}}

export default function Offseason({c,save,onBack}:{c:any;save:(x:any)=>void;onBack:()=>void}){
 const off:Off=c.off,team:Team=c.teams[c.me],[watch,setWatch]=useState(false),[msg,setMsg]=useState('');
 const quota=2+off.freed-off.taken;
 const setPlayers=(players:Player[])=>c.teams.map((t:Team,k:number)=>k===c.me?{...t,players}:t);
 const answer=(r:Req,yes:boolean)=>{const p=team.players.find(p=>p.name===r.name),requests=off.requests.filter(x=>x!==r);
  if(!p)return save({...c,off:{...off,requests}});
  if(!yes){setMsg(`${p.name} kecewa, moralnya turun.`);return save({...c,off:{...off,requests},teams:setPlayers(team.players.map(q=>q===p?{...q,morale:55}:q))})}
  if(r.type==='gaji'){const fee=wage(p)*4;if(c.money<fee)return setMsg(`Kas kurang, butuh ${fee} juta.`);
   setMsg(`${p.name} senang dan memperpanjang kontrak.`);
   return save({...c,money:c.money-fee,off:{...off,requests},teams:setPlayers(team.players.map(q=>q===p?{...q,morale:95,years:q.years+1}:q))})}
  const fee=r.type==='jual'?sellValue(p):Math.round(sellValue(p)/4);
  setMsg(r.type==='jual'?`${p.name} dijual seharga ${fee} juta.`:`${p.name} dipinjamkan semusim, biaya ${fee} juta.`);
  save({...c,money:c.money+fee,loans:r.type==='loan'?[...c.loans??[],p]:c.loans,off:{...off,requests,freed:off.freed+1},teams:setPlayers(release(team.players,p.name))})};
 const sell=(p:Player)=>{setMsg(`${p.name} dijual seharga ${sellValue(p)} juta.`);
  save({...c,money:c.money+sellValue(p),off:{...off,freed:off.freed+1,requests:off.requests.filter(r=>r.name!==p.name)},teams:setPlayers(release(team.players,p.name))})};
 const open=()=>{const used=new Set<string>(c.teams.flatMap((t:Team)=>t.players.map(p=>p.name)));
  // Dua pendaftar per role, agar bisa dibagi menjadi dua tim trial.
  const applicants=[0,1].flatMap(()=>ROLES.map(role=>{const p=rookie(role,55+Math.floor(Math.random()*24));const name=freshName(used);used.add(name);return {...p,name}}));
  save({...c,off:{...off,applicants}})};
 const list=off.applicants??[];
 const trialTeams=[{name:'Trial Biru',players:list.slice(0,5)},{name:'Trial Merah',players:list.slice(5,10)}];
 const done=(games:Result[])=>{setWatch(false);save({...c,off:{...off,pts:sumPts(games)}})};
 const score=(p:Player)=>ovr(p)+(p.pot-ovr(p))*.3+(off.pts?.[p.name]??0)/Math.max(1,...Object.values(off.pts??{}))*10;
 const ranked=[...list].sort((a,b)=>score(b)-score(a));
 const take=(p:Player)=>{const fee=wage(p)*4;if(c.money<fee)return setMsg(`Kas kurang, butuh ${fee} juta.`);
  const ps=[...team.players],i=ps.findIndex(q=>q.name===`Akademi ${p.role}`),joined={...p,years:2,salary:wage(p),buy:fee};
  if(i>=0)ps[i]=joined;else ps.push(joined);
  setMsg(`${p.name} resmi bergabung.`);
  save({...c,money:c.money-fee,teams:setPlayers(ps),off:{...off,taken:off.taken+1}})};
 if(watch)return <Watch title="Trial pemain" label="Seleksi" teams={trialTeams} onDone={done} onExit={()=>setWatch(false)}/>;
 return <><button className="text-sky-300" onClick={onBack}>Kembali</button>
  <p role="status" className="text-amber-300 min-h-7">{msg}</p>
  <h2>Permintaan pemain</h2>
  {off.requests.length?off.requests.map(r=><div key={r.name} className="panel mb-2"><p><b>{r.name}</b> {r.type==='gaji'?'minta naik gaji':r.type==='jual'?'minta dijual':'minta dipinjamkan (loan)'}.</p>
   <div className="flex gap-2"><button className="btn flex-1" onClick={()=>answer(r,true)}>Setujui</button><button className="row justify-center! flex-1" onClick={()=>answer(r,false)}>Tolak</button></div></div>):<p>Tidak ada permintaan.</p>}
  <h2>Pendaftaran pemain</h2>
  <p className="mb-2">Kas {c.money} juta. Sisa slot: {quota} (jual atau loan pemain menambah slot).</p>
  {!off.applicants?<button className="btn" onClick={open}>Buka pendaftaran</button>:<>
   {!off.pts&&<><button className="btn mb-2" onClick={()=>setWatch(true)}>Tonton trial</button><p>Trial harus ditonton dulu sebelum memilih.</p></>}
   {(off.pts?ranked:list).map((p,i)=>{const joined=team.players.some(q=>q.name===p.name);return <div key={p.name} className="row">
    <span>{p.name}{off.pts&&i<3&&<b className="text-amber-300"> ★ Rekomendasi {i+1}</b>}<small className="block">{p.role}, {p.age} th, OVR {ovr(p)}, potensi {p.pot}{off.pts?`, poin trial ${off.pts[p.name]??0}`:''}</small></span>
    {off.pts&&<button className="text-sky-300" disabled={joined||quota<1} onClick={()=>take(p)}>{joined?'Bergabung':quota<1?'Slot penuh':`Ambil (${wage(p)*4} jt)`}</button>}</div>})}</>}
  <h2>Jual pemain</h2>
  {team.players.filter(p=>!p.name.startsWith('Akademi')).map(p=><div key={p.name} className="row"><span>{p.name}<small className="block">{p.role}, OVR {ovr(p)}</small></span><button className="text-rose-300" onClick={()=>sell(p)}>Jual ({sellValue(p)} jt)</button></div>)}
 </>}
