import {artUrl,faceUrls} from './art';
import {useEffect,useMemo,useState} from 'react';
import {HEROES,Team} from './data';
import {TACTICS} from './engine';
import {heroPool,USE} from './Analisis';
import {Avatar,Crest} from './ui';
const FORMAT={
 'MRL':'bF bS bF bS bF bS pF pS pS pF pF pS bS bF bS bF pS pF pF pS',
 '1-2-2':'bF bS bS bF bF bS bS bF bF bS pF pS pS pF pF pS pS pF pF pS'};
const SPEECH=['Tenang, kita masih bisa balikkan keadaan.','Jangan lengah, tutup seri ini.','Main lepas, percaya sama draft kita.'];
const LANE=['EXP','Jungler','Mid','Gold','Roamer'];

import {PLAN,STYLE,FOCUS,GOLDPLAN,LANES5,aiScore,arrange,warnings,laneFit} from './lanes';
function HeroPortrait({name}:{name:string}){
 return <div className="relative w-full aspect-[4/5] overflow-hidden rounded-lg border border-amber-500/60">
  <img src={artUrl(name)} alt={name} className="w-full h-full object-cover"/>
  <img key={name} src={faceUrls(name)[0]} alt="" className="absolute inset-0 w-full h-full object-cover" onError={e=>{const el=e.currentTarget,u=faceUrls(name),i=Number(el.dataset.i??0)+1;if(i<u.length){el.dataset.i=String(i);el.src=u[i]}else el.style.display='none'}}/>
  <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/95 to-transparent pointer-events-none"/>
  <span className="absolute bottom-1 left-1 right-1 text-center text-[11px] font-extrabold leading-tight drop-shadow">{name}</span>
 </div>
}

export default function Draft({team,opp,game,score,onSwap,onStart}:{team:Team;opp:Team;game:number;score:number[];onSwap:(a:number,b:number)=>void;onStart:(picks:number[][],tactic:number,boost:number)=>void}){
 const [fmt,setFmt]=useState<keyof typeof FORMAT>('MRL'),[first,setFirst]=useState<boolean|null>(null),[acts,setActs]=useState<number[]>([]),[tac,setTac]=useState(1),[time,setTime]=useState(30),[pick,setLane]=useState(-1),[talk,setTalk]=useState(0),[search,setSearch]=useState(''),[pos,setPos]=useState<Record<number,number>>({});
 // pos: hero -> lane yang dipilih (bebas, tidak harus lane bawaan hero).
 const seq=FORMAT[fmt].split(' ').map(s=>({ban:s[0]==='b',side:(s[1]==='F')===(first??true)?0:1}));
 const turn=first===null?undefined:seq[acts.length];
 const list=(side:number,ban:boolean)=>acts.filter((_,i)=>seq[i].side===side&&seq[i].ban===ban);
 const valid=(i:number)=>!!turn&&i>=0&&!acts.includes(i);
 const laneTaken=(side:number,r:number)=>list(side,false).some(k=>k>=0&&pos[k]===r);
 const [pending,setPending]=useState(-1),[,redraw]=useState(0);
 const best=()=>HEROES.map((h,i)=>i).filter(valid).sort((a,b)=>HEROES[b].power-HEROES[a].power);
 const choose=(i:number,lane?:number)=>{if(lane!==undefined&&i>=0)setPos(p=>({...p,[i]:lane}));setActs([...acts,i]);setTime(30);setLane(-1);setSearch('')};
 useEffect(()=>{if(!turn)return;
  if(turn.side===1){const t=setTimeout(()=>{const b=best();if(!b.length){choose(-1);return}
   const mine=list(1,false),theirs=list(0,false),free=[0,1,2,3,4].filter(r=>!laneTaken(turn.ban?0:1,r));
   let top=-1e9,hi=b[0],lane=free[0]??0;for(const r of free.length?free:[0]){const pool=heroPool((turn.ban?team:opp).players[r].name,r);for(const i of b){const s=aiScore(i,r,turn.ban?theirs:mine,turn.ban?mine:theirs,pool);if(s>top){top=s;hi=i;lane=r}}}
   choose(hi,turn.ban?undefined:lane)},900);return()=>clearTimeout(t)}
  const t=setTimeout(()=>{if(time>0)setTime(time-1)},1000);return()=>clearTimeout(t)
 },[acts.length,time,first]);
 const slot=(i:number|undefined,ban:boolean)=><span className={`grid place-items-center rounded-lg text-[10px] font-bold w-9 h-9 border ${ban?'border-rose-500 bg-rose-950':'border-sky-400 bg-slate-900'}`} title={i!==undefined&&i>=0?HEROES[i]?.name:'Kosong'}>{i===undefined||i<0?(ban?'⊘':'?'):HEROES[i].name.slice(0,3).toUpperCase()}</span>;
 const column=(t:Team,side:number)=><div className="flex-1 min-w-0 rounded-xl bg-slate-900/70 border border-slate-700 p-2">{t.players.slice(0,5).map((p,n)=>{const h=list(side,false).find(k=>k>=0&&pos[k]===n);return <div key={n} className={`flex items-center gap-2 my-1 p-1.5 rounded-lg ${side?'flex-row-reverse text-right bg-rose-950/30':'bg-sky-950/30'}`}><Avatar name={p.name} team={t.name} size={34}/><span className="flex-1 min-w-0 text-[11px] truncate">{p.name}<small className="block text-amber-300">{h===undefined?LANE[n]:HEROES[h].name}</small></span></div>})}</div>;
 const boost=()=>{const need=score[0]<score[1]?0:score[0]>score[1]?1:2;return talk===need?2:-.5};
 const header=<div className="flex justify-between items-center gap-2"><Crest name={team.name}/><b className="num text-xl text-center">Game {game}: {score[0]} - {score[1]}</b><Crest name={opp.name}/></div>;
 // Semua hero tampil; yang lane bawaannya sama ditaruh paling atas.
 const visible=useMemo(()=>HEROES.map((h,i)=>({h,i})).filter(x=>x.h.name.toLowerCase().includes(search.trim().toLowerCase())).sort((a,b)=>+(b.h.role===pick)-+(a.h.role===pick)||b.h.power-a.h.power),[pick,search]);
 if(first===null)return <>{header}<h2>Susunan pemain</h2>{team.players.slice(0,5).map((p,n)=><label key={n} className="row"><span>{LANE[n]}</span><select className="bg-slate-900 rounded p-1" value={n} onChange={e=>onSwap(n,+e.target.value)}><option value={n}>{p.name}</option>{team.players.map((q,k)=>k>=5&&q.role===p.role?<option key={k} value={k}>{q.name} (sub)</option>:null)}</select></label>)}
  <h2>Format draft</h2><div className="flex gap-2">{(Object.keys(FORMAT) as (keyof typeof FORMAT)[]).map(f=><button key={f} className={`row justify-center! ${fmt===f?'sel':''}`} onClick={()=>setFmt(f)}>{f}</button>)}</div><button className="btn mt-3" onClick={()=>setFirst(true)}>Ambil first pick</button><button className="btn mt-2" onClick={()=>setFirst(false)}>Ambil second pick</button></>;
 return <>{header}
  <div className="flex justify-between my-2 gap-1">{[0,1].map(s=><div key={s} className={`flex gap-1 ${s?'flex-row-reverse':''}`}>{[0,1,2,3,4].map(n=><span key={n}>{slot(list(s,true)[n],true)}</span>)}</div>)}</div>
  <div className={`text-center rounded-xl py-2 border ${turn?.ban?'bg-rose-950 border-rose-700':'bg-sky-950 border-sky-700'}`} aria-live="polite"><b className="num text-xl">{turn?`${turn.ban?'BAN HERO':'PICK HERO'} · ${turn.side?opp.name:team.name}`:'DRAFT SELESAI'}</b>{turn&&<div className="num text-3xl">00:{String(time).padStart(2,'0')}</div>}</div>
  <div className="flex gap-2 my-2">{column(team,0)}{column(opp,1)}</div>
  {turn?<><p className="text-center my-2 font-bold">{turn.side?'Lawan sedang memilih...':`Giliran kamu: pilih lane, lalu hero apa saja untuk di-${turn.ban?'ban':'pick'}`}</p>
  <div className="grid grid-cols-5 gap-1">{LANE.map((l,r)=><button key={l} disabled={turn.side===1||(!turn.ban&&laneTaken(0,r))} className={`row justify-center! text-[11px] px-1 ${pick===r?'sel':''}`} onClick={()=>{setLane(r);setSearch('')}}>{l}</button>)}</div>
  {turn.side===0&&pending>=0&&valid(pending)&&<button className="btn my-2" onClick={()=>{choose(pending,turn.ban?undefined:pick);setPending(-1)}}>Konfirmasi {turn.ban?'ban':'pick'} {HEROES[pending].name}{!turn.ban&&pick>=0?` (cocok ${laneFit(HEROES[pending],pick)})`:''}</button>}
  {turn.side===0&&pick>=0&&<><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari nama hero..." className="w-full my-2 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-sky-400"/>
  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">{visible.map(({h,i})=><button key={h.name} disabled={!valid(i)} onClick={()=>setPending(i)} className={`min-w-0 rounded-xl border p-1.5 text-center transition ${valid(i)?'border-slate-600 bg-slate-900 hover:border-sky-400':'border-slate-800 bg-slate-950 opacity-35'}`}><HeroPortrait name={h.name}/><div className="flex justify-between items-center mt-1 px-1"><small className="text-slate-400">{LANE[h.role]}</small><small className="text-amber-300">EXP {h.power}</small></div></button>)}</div>
  {!visible.length&&<p className="text-center text-sm text-slate-400 py-4">Hero tidak ditemukan.</p>}</>}
  </>:<>{warnings(list(0,false)).map(w=><p key={w} className="row text-amber-300">⚠ {w}</p>)}
  <h2>Lane tim kamu</h2>{list(0,false).filter(k=>k>=0).map(k=><label key={k} className="row"><span>{HEROES[k].name}</span><select className="bg-slate-900 rounded p-1" value={pos[k]} onChange={e=>{const to=+e.target.value,other=list(0,false).find(x=>pos[x]===to);setPos(p=>({...p,[k]:to,...(other!==undefined?{[other]:p[k]}:{})}))}}>{LANES5.map((l,r)=><option key={l} value={r}>{l} ({laneFit(HEROES[k],r)})</option>)}</select></label>)}
  <h2>Instruksi pelatih</h2>{([['Gaya',STYLE,'style'],['Fokus',FOCUS,'focus'],['Gold laner',GOLDPLAN,'gold']] as const).map(([l,o,key])=><label key={key} className="row"><span>{l}</span><select className="bg-slate-900 rounded p-1" value={PLAN[key]} onChange={e=>{PLAN[key]=+e.target.value;redraw(x=>x+1)}}>{o.map((v,n)=><option key={v} value={n}>{v}</option>)}</select></label>)}
  <h2>Motivasi tim</h2>{SPEECH.map((m,i)=><button key={i} className={`row ${talk===i?'sel':''}`} onClick={()=>setTalk(i)}>{m}</button>)}<h2>Taktik map</h2>{TACTICS.map((t,i)=><button key={t} className={`row ${tac===i?'sel':''}`} onClick={()=>setTac(i)}>{t}</button>)}<button className="btn mt-3" onClick={()=>{PLAN.team=team.name;const p=[0,1].map(s=>LANE.map((_,r)=>list(s,false).find(k=>k>=0&&pos[k]===r)??0));onStart([p[0],arrange(list(1,false))],tac,boost())}}>Mulai game {game}</button></>}
 </>;
}
