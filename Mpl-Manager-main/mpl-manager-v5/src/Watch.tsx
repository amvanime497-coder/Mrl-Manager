import {useEffect,useState} from 'react';
import Match from './Match';
import Chat from './Chat';
import {simulate,Result,needFor} from './engine';
import {HEROES,MAPS,LEAGUES,makeTeams,Team,ACTIVE_MAP} from './data';

export function Cup({title,team,onClose}:{title:string;team:string;onClose:()=>void}){
 return <div role="dialog" aria-label={`${team} juara ${title}`} className="fixed inset-0 z-50 grid place-items-center bg-slate-950/95 overflow-hidden p-4">
  <style>{`.fw{position:absolute;width:6px;height:6px;border-radius:9px;opacity:0;animation:fw 1.6s ease-out infinite}@keyframes fw{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--x),var(--y));opacity:0}}@media (prefers-reduced-motion:reduce){.fw{display:none}}`}</style>
  {[...Array(6)].flatMap((_,b)=>[...Array(18)].map((_,i)=><i key={b+'-'+i} className="fw" style={{left:`${12+(b*31)%76}%`,top:`${12+(b*23)%55}%`,background:['#ffd166','#45c4ff','#ff5468','#55e6a5'][(b+i)%4],animationDelay:`${b*.35}s`,'--x':`${Math.cos(i*Math.PI/9)*90}px`,'--y':`${Math.sin(i*Math.PI/9)*90+25}px`} as any}/>))}
  <div className="relative text-center">
   <svg viewBox="0 0 120 130" width="180" className="mx-auto" aria-hidden="true"><path d="M30 10h60v30c0 22-13 36-30 36S30 62 30 40z" fill="#ffd166"/><path d="M30 18H12c0 22 10 32 24 32M90 18h18c0 22-10 32-24 32" fill="none" stroke="#ffd166" strokeWidth="7"/><path d="M53 74h14v24H53zM36 98h48v12H36zM28 110h64v14H28z" fill="#d99a1e"/><path d="M60 22l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="#fff4cc"/></svg>
   <p className="num text-4xl text-amber-300 mt-3">{team}</p><p className="font-bold mb-4">Juara {title}</p>
   <button className="btn" onClick={onClose}>Tutup</button></div></div>}

export function draft(){const used:number[]=[];const take=(role?:number)=>{const pool=HEROES.map((_,i)=>i).filter(i=>!used.includes(i)&&(role===undefined||HEROES[i].role===role)).sort((a,b)=>HEROES[b].power-HEROES[a].power).slice(0,6);const h=pool[Math.floor(Math.random()*pool.length)];used.push(h);return h};
 const bans=[0,1].map(()=>[take(),take(),take()]),picks=[[] as number[],[] as number[]];for(let r=0;r<5;r++){picks[0].push(take(r));picks[1].push(take(r))}return {bans,picks}}

// Tonton satu seri BO3 (laga hari ini). Hasilnya dicatat ke bracket.
export default function Watch({title,label,teams,onDone,onExit}:{title:string;label:string;teams:Team[];onDone:(games:Result[])=>void;onExit:()=>void}){
 const [games,setGames]=useState<Result[]>([]);
 const [d,setD]=useState(draft),[shown,setShown]=useState(0),[match,setMatch]=useState<Result|null>(null),[mapId,setMapId]=useState(()=>Math.floor(Math.random()*4));
 const [a,b]=teams;
 useEffect(()=>{if(match||shown>=10)return;const t=setTimeout(()=>setShown(shown+1),700);return()=>clearTimeout(t)},[shown,match]);
 const score=[0,1].map(s=>games.filter(g=>g.winner===s).length);
 const need=needFor(label);
 const play=()=>{const map=need>2&&games.length?(mapId+1)%4:MAPS[Math.floor(Math.random()*MAPS.length)].id;ACTIVE_MAP.id=map;const g=simulate(a,b,d.picks,[1,1]),all=[...games,g];setGames(all);setMapId(map);
  setMatch({...g,events:g.events.map(e=>({...e,game:all.length})),gameScores:all.map(x=>[x.winner===0?1:0,x.winner===1?1:0])})};
 const after=()=>{setMatch(null);setShown(0);setD(draft());if(Math.max(...score)>=need)onDone(games)};
 const names=(side:number)=>d.picks[side].map(h=>HEROES[h].name);
 return <><p className="font-bold text-amber-300 my-2">Penonton: {title}, {label} (BO{need*2-1})</p>
  {match?<Match key={games.length+a.name} spectate chat={e=><Chat teams={[a.name,b.name]} event={e}/>} result={{...match,need}} names={[a.name,b.name]} heroes={[...names(0),...names(1)]} players={[a,b].map(t=>t.players.slice(0,5).map(p=>p.name))} mapId={mapId} tac={[1,1]} onDone={after}/>
  :<><p className="num text-2xl text-center">{a.name} {score[0]} - {score[1]} {b.name}</p>
   <div className="grid grid-cols-2 gap-2 my-2">{[0,1].map(s=><section key={s} className="panel"><b className={s?'text-rose-400':'text-sky-400'}>{[a,b][s].name}</b><p className="text-xs opacity-70">Ban: {d.bans[s].map(h=>HEROES[h].name).join(', ')}</p>
    {d.picks[s].map((h,i)=><p key={i} className="row">{shown>i*2+s?HEROES[h].name:'Memilih…'}</p>)}</section>)}</div>
   <button className="btn" onClick={()=>shown<10?setShown(10):play()}>{shown<10?'Percepat draft':`Tonton game ${games.length+1}`}</button>
   <Chat teams={[a.name,b.name]}/>
   <button className="row justify-center! mt-2" onClick={onExit}>Keluar dari tayangan</button></>}</>}
