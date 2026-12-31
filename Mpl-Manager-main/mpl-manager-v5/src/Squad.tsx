import {useState} from 'react';
import {ovr,ROLES,Player} from './data';
import {Bar,ROLE_COLOR,Avatar} from './ui';
export const FOCUS=['Merata','Mekanik','Game sense','Teamwork','Mental'];
const ATTR=[['mech','Mekanik'],['sense','Game sense'],['team','Teamwork'],['cons','Konsistensi'],['mental','Mental'],['comm','Komunikasi'],['xp','Pengalaman'],['pot','Potensi']] as const;
export default function Squad({players,focus,onFocus,onSwap}:{players:Player[];focus:number;onFocus:(f:number)=>void;onSwap:(i:number)=>void}){
 const [open,setOpen]=useState(-1);
 return <><h2>Skuad</h2><label className="block mb-2">Fokus latihan pekan ini<select className="panel w-full" value={focus} onChange={e=>onFocus(+e.target.value)}>{FOCUS.map((f,i)=><option key={f} value={i}>{f}</option>)}</select></label>
  {players.map((p,i)=>{const role=ROLES.indexOf(p.role as typeof ROLES[number]);return <div key={i}>
   {(i===0||i===5)&&<h2>{i?'Cadangan':'Starter'}</h2>}
   <button className="row" aria-expanded={open===i} onClick={()=>setOpen(open===i?-1:i)}>
    <span className="w-16 text-center text-sm rounded" style={{background:ROLE_COLOR[role]}}>{p.role}</span>
    <Avatar name={p.name} team="skuad"/>
    <span className="flex-1">{p.name}<small className="block opacity-70">{p.age} th, kondisi {p.cond??90}%, moral {p.morale??65}</small></span>
    <b className="num text-3xl">{ovr(p)}</b></button>
   {open===i&&<div className="panel mb-2">{ATTR.map(([k,l])=><Bar key={k} label={l} v={p[k]}/>)}
    <p className="my-2">Main {p.apps??0} kali, MVP {p.mvp??0} kali, gaji {p.salary}, kontrak {p.years} musim</p>
    {i>=5&&<button className="btn" onClick={()=>{onSwap(i);setOpen(-1)}}>Jadikan starter</button>}</div>}
  </div>})}</>}
