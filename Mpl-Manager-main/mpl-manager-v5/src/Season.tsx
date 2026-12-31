import {useState} from 'react';
import {HEROES,LEAGUES,ovr,Player,Team} from './data';
import Board,{sim,total} from './Board';
import {LIGA2} from './liga2';
import {sumPts,standings,Game} from './engine';
import {wage} from './manage';
import {Crest} from './ui';
const BASE=HEROES.map(h=>h.power);
export const applyPatch=(p:Record<string,number>={})=>HEROES.forEach((h,i)=>h.power=BASE[i]+(p[h.name]??0));
export function newPatch(){const pool=[...HEROES].sort((a,b)=>b.power-a.power),pick=(l:typeof pool)=>[...l].sort(()=>Math.random()-.5).slice(0,4);
 return Object.fromEntries([...pick(pool.slice(0,15)).map(h=>[h.name,-7]),...pick(pool.slice(30,70)).map(h=>[h.name,8])]) as Record<string,number>}
export const SPONSOR_Q=[['Kami evaluasi draft dan jadwal scrim, progresnya kami laporkan tiap pekan.',3,0],['Pemain memang lagi tidak niat, itu bukan salah saya.',-7,-100],['Santai saja, nanti juga menang sendiri.',-5,-60]] as const;
const TALK=[['"Roamer telat terus, makanya kita kalah!"','Kita bahas replay bareng, tidak ada yang disalahkan sendirian.'],['"Draft kita jelek, hero saya selalu dikorbankan."','Sebutkan hero nyamanmu, kita siapkan di draft berikutnya.'],['"Saya sudah gendong, yang lain ke mana?"','Performamu bagus, tapi kemenangan butuh lima orang.']];
type C=any;
export function Room({c,save,onScrim}:{c:C;save:(x:C)=>void;onScrim:(foe:Team)=>void}){
 const [lg,setLg]=useState(c.league),[tm,setTm]=useState(0),[msg,setMsg]=useState('');
 const me:Team=c.teams[c.me],key=`${c.season}-${c.week}`,last=[...c.games].reverse().find((g:Game)=>g.a===c.me||g.b===c.me),lost=last&&last.winner!==c.me;
 const n=c.games.length,who=me.players[n%5],[complaint,good]=TALK[n%3],used=c.scrim?.key===key?c.scrim.n:0;
 const mood=(d:number,cond=0)=>({...me,players:me.players.map((p,i)=>i<5?{...p,morale:Math.max(30,Math.min(99,(p.morale??70)+d)),cond:Math.max(40,(p.cond??90)+cond)}:p)});
 const withMe=(t:Team)=>c.teams.map((x:Team,i:number)=>i===c.me?t:x);
 const opts=[good,'Diam! Ikuti saja perintah saya.','Ya sudah, memang dia yang salah.'].map((t,i)=>({t,i})).sort((a,b)=>(a.i+n)%3-(b.i+n)%3);
 const pool:Team[]=lg===c.league?c.teams:c.world?.[lg]??[],foe=pool[tm];
 return <><p role="status" className="text-amber-300 my-2">{msg}</p>
  {lost&&c.talked!==key&&<section className="panel"><h2 className="!mt-0">Ruang diskusi</h2><p>{who.name}: {complaint}</p>{opts.map(o=><button key={o.i} className="row" onClick={()=>{save({...c,talked:key,teams:withMe(mood(o.i?-6:8))});setMsg(o.i?'Suasana makin panas. Moral turun.':'Tim tenang dan sepakat memperbaiki taktik. Moral naik.')}}>{o.t}</button>)}</section>}
  <h2>Scrim ({used}/3 pekan ini)</h2><select aria-label="Liga scrim" className="bg-slate-800 p-2 w-full" value={lg} onChange={e=>{setLg(e.target.value);setTm(0)}}>{LEAGUES.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select>
  <select aria-label="Lawan scrim" className="bg-slate-800 p-2 w-full my-1" value={tm} onChange={e=>setTm(+e.target.value)}>{pool.map((t,i)=><option key={t.name} value={i}>{t.name}</option>)}</select>
  <button className="btn" disabled={used>=3||!foe||foe.name===me.name} onClick={()=>{save({...c,scrim:{key,n:used+1}});onScrim(foe)}}>Draft scrim BO1</button>
  {(c.scrimLog??[]).map((t:string,i:number)=><p key={i} className="row">{t}</p>)}</>}
export function Potw({list}:{list:{w:number;name:string;team:string;pts:number}[]}){
 return list.length?<section className="panel my-2"><b>Pemain terbaik pekan {list[0].w+1}: {list[0].name}</b><small className="block">{list[0].team}, {list[0].pts} poin</small>{list.slice(1,6).map(x=><small key={x.w} className="block opacity-70">Pekan {x.w+1}: {x.name} ({x.team})</small>)}</section>:<p className="my-2">Pemain terbaik pekan ini muncul setelah pekan pertama dimainkan.</p>}
export function best(rs:{pts?:Record<string,number>;mvp:string}[],teams:Team[],w:number){const pts=sumPts(rs as any);rs.forEach(r=>pts[r.mvp]=(pts[r.mvp]??0)+3);
 const [name,n]=Object.entries(pts).sort((a,b)=>b[1]-a[1])[0]??['',0];const team=teams.find(t=>t.players.some(p=>p.name===name))?.name??'';return {w,name,team,pts:n}}
export function Leagues({c}:{c:C}){const [lg,setLg]=useState('mdl');const teams:Team[]=c.world?.[lg]??[];
 const upto=teams.length?Math.round(Math.min(1,c.week/total(c.teams.length))*total(teams.length)):0;
 const {games,stats}=sim(teams,upto,c.season*97+lg.split('').reduce((n,x)=>n+x.charCodeAt(0),0));
 return <><h2>Liga 2 dan liga lain</h2><select aria-label="Pilih liga" className="bg-slate-800 p-2 w-full" value={lg} onChange={e=>setLg(e.target.value)}>{[...LIGA2,...LEAGUES.filter(l=>l.id!==c.league)].map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select>
  {teams.length>0&&<><Board teams={teams} games={games} stats={stats}/>
  {standings(teams.length,games).map((s,i)=><p key={s.id} className="row"><span>{i+1}</span><Crest name={teams[s.id].name} size={28}/><span className="flex-1">{teams[s.id].name}</span><b>{s.w} - {s.l}</b></p>)}</>}</>}
export function Renew({c,save}:{c:C;save:(x:C)=>void}){
 const [i,setI]=useState(0),[pay,setPay]=useState(0),[years,setYears]=useState(1),[main,setMain]=useState(true),[msg,setMsg]=useState('');
 const p:Player=c.teams[c.me].players[i];
 const send=()=>{const need=wage(p);
  if(ovr(p)>=80&&!main)return setMsg(`${p.name}: "Saya mau jadi tim utama."`);
  if(p.age>=25&&years<2)return setMsg(`${p.name}: "Saya butuh kontrak minimal 2 musim."`);
  if(pay<need)return setMsg(pay<need*.7?`${p.name}: "Tawarannya terlalu kecil."`:`${p.name}: "Naikkan sedikit, saya minta ${need} juta."`);
  if(c.money<pay*4)return setMsg(`Kas kurang untuk bonus tanda tangan ${pay*4} juta.`);
  save({...c,money:c.money-pay*4,teams:c.teams.map((t:Team,k:number)=>k===c.me?{...t,players:t.players.map((q,j)=>j===i?{...q,salary:wage(p),years}:q)}:t)});setMsg(`${p.name} setuju dan menandatangani kontrak ${years} musim.`)};
 return <section className="panel"><select aria-label="Pemain" className="bg-slate-900 p-2 w-full" value={i} onChange={e=>{setI(+e.target.value);setMsg('')}}>{c.teams[c.me].players.map((q:Player,j:number)=><option key={j} value={j}>{q.name}, sisa {q.years} musim, gaji {q.salary}</option>)}</select>
  <label className="block my-2">Gaji per musim (juta)<input type="number" className="bg-slate-900 p-2 w-full" value={pay} onChange={e=>setPay(+e.target.value)}/></label>
  <div className="flex gap-2"><select aria-label="Durasi" className="bg-slate-900 p-2 flex-1" value={years} onChange={e=>setYears(+e.target.value)}>{[1,2,3].map(y=><option key={y} value={y}>{y} musim</option>)}</select><select aria-label="Status" className="bg-slate-900 p-2 flex-1" value={+main} onChange={e=>setMain(!!+e.target.value)}><option value={1}>Tim utama</option><option value={0}>Cadangan</option></select></div>
  <button className="btn mt-2" onClick={send}>Ajukan kontrak</button><p role="status" className="text-amber-300">{msg}</p></section>}
