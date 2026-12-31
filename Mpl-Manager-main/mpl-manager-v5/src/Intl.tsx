// Turnamen internasional (Piala Samudra / World Crown): bracket 8 tim, satu laga BO3 per hari.
import {LEAGUES,makeTeams,Team} from './data';
import {simulateBO3,needFor,sumPts,Result} from './engine';
import {draft} from './Watch';
import {record,top,Stats} from './world';
import {Crest} from './ui';

export type Played={a:number;b:number;w:number;score:number[];mvp:string};
// me = indeks tim kita di teams, -1 bila tidak lolos.
export type Tour={name:string;teams:Team[];me:number;played:Played[];stats:Stats};
export const tourName=(season:number)=>season%2?'Piala Samudra':'World Crown';
export const ROUND=(i:number)=>i<4?`Perempat final ${i+1}`:i<6?`Semifinal ${i-3}`:'Grand final';
const shuffle=<T,>(a:T[])=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// own = liga kita, reps = wakil liga kita. Sisanya diacak dari 3 tim teratas tiap liga lain.
export function createTour(season:number,own:string,reps:Team[],mine?:Team):Tour{
 const pool=shuffle(LEAGUES.filter(l=>l.id!==own).flatMap(l=>makeTeams(l.id).slice(0,3))).filter(t=>!reps.some(r=>r.name===t.name));
 const teams=shuffle([...reps,...pool.slice(0,8-reps.length)]);
 return {name:tourName(season),teams,me:mine?teams.findIndex(t=>t.name===mine.name):-1,played:[],stats:{}}}

// Pasangan laga ke-i (0-3 perempat final, 4-5 semifinal, 6 grand final). -1 = belum diketahui.
export const pair=(t:Tour,i:number):number[]=>i<4?[i*2,i*2+1]:[t.played[(i-4)*2]?.w??-1,t.played[(i-4)*2+1]?.w??-1];
export const finished=(t:Tour)=>t.played.length>=7;
export const champion=(t:Tour)=>finished(t)?t.teams[t.played[6].w]:undefined;
export const alive=(t:Tour)=>t.me>=0&&!t.played.some(p=>(p.a===t.me||p.b===t.me)&&p.w!==t.me);
export const myTurn=(t:Tour)=>!finished(t)&&t.me>=0&&pair(t,t.played.length).includes(t.me);

// Catat satu seri (daftar game, sisi 0 = tim pertama di pasangan).
export function advance(t:Tour,games:Result[]):Tour{
 const [a,b]=pair(t,t.played.length),score=[0,1].map(s=>games.filter(g=>g.winner===s).length),mvp=games[games.length-1].mvp;
 return {...t,played:[...t.played,{a,b,w:score[0]>score[1]?a:b,score,mvp}],stats:record(t.stats,[t.teams[a],t.teams[b]],sumPts(games),mvp)}}
export function skip(t:Tour):Tour{
 const [a,b]=pair(t,t.played.length),r=simulateBO3(t.teams[a],t.teams[b],draft().picks,[0,0],Math.random,needFor(ROUND(t.played.length)));
 const games=r.gameScores!.map(s=>({...r,winner:s[0]?0:1}));
 // pts milik BO3 sudah total, jadi hanya dihitung sekali.
 return advance(t,games.map((g,i)=>i?{...g,pts:{}}:g))}
export function finishAll(t:Tour):Tour{while(!finished(t))t=skip(t);return t}

export function Bracket({t}:{t:Tour}){
 const day=t.played.length,champ=champion(t),best=top(t.stats).slice(0,5);
 return <section className="my-3"><h2>Bracket {t.name}</h2>
  {champ&&<p className="panel text-center text-amber-300 font-bold mb-2">Juara: {champ.name}</p>}
  {[...Array(7).keys()].map(i=>{const p=t.played[i],ids=pair(t,i);
   return <div key={i} className={'panel mb-2 '+(i===day?'sel':'')}>
    <small>Hari {i+1}, {ROUND(i)}{i===day?' (hari ini)':''}</small>
    {ids.map((id,s)=><div key={s} className={'flex items-center gap-2 '+(p&&p.w!==id?'opacity-50':'')}>
     {id>=0?<Crest name={t.teams[id].name} size={24}/>:<span className="w-6"/>}
     <span className={'flex-1 '+(id>=0&&id===t.me?'font-bold text-amber-300':'')}>{id>=0?t.teams[id].name:'Menunggu pemenang'}</span>
     <b className="num">{p?p.score[s]:'-'}</b></div>)}
    {p&&<small className="block opacity-70">MVP seri: {p.mvp}</small>}</div>})}
  <h2>Pemain terbaik {t.name}</h2>
  {best.length?best.map((p,i)=><p key={p.name+p.team} className="row"><span>{i+1}. {p.name}<small className="block">{p.team}</small></span><span>{p.pts} poin, {p.mvp} MVP</span></p>):<p>Belum ada data.</p>}
 </section>}
