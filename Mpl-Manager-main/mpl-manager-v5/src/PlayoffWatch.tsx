import {useState} from 'react';
import Match from './Match';
import Chat from './Chat';
import {draft} from './Watch';
import {simulateBO3,needFor,Result} from './engine';
import {HEROES,MAPS,Team} from './data';
// Tonton laga playoff liga saat tim kita tidak bermain. Hasilnya dipakai di bagan.
export default function PlayoffWatch({label,pairs,onDone,onExit}:{label:string;pairs:Team[][];onDone:(r:Result[])=>void;onExit:()=>void}){
 const [list]=useState(()=>pairs.map(([a,b])=>{const d=draft();return {a,b,d,r:simulateBO3(a,b,d.picks,[0,0],Math.random,needFor(label)),map:MAPS[Math.floor(Math.random()*MAPS.length)].id}}));
 const [i,setI]=useState(0),[on,setOn]=useState(false),m=list[i],two=[m.a,m.b];
 const next=()=>{setOn(false);if(i+1<list.length)setI(i+1);else onDone(list.map(x=>x.r))};
 return <><p className="font-bold text-amber-300 my-2">Playoff: {label}, laga {i+1} dari {list.length}</p>
  {on?<Match key={i} spectate chat={e=><Chat teams={[m.a.name,m.b.name]} event={e}/>} result={m.r} names={[m.a.name,m.b.name]} heroes={[0,1].flatMap(s=>m.d.picks[s].map(h=>HEROES[h].name))} players={two.map(t=>t.players.slice(0,5).map(p=>p.name))} mapId={m.map} tac={[1,1]} onDone={next}/>
  :<><p className="num text-2xl text-center my-3">{m.a.name} vs {m.b.name}</p>
   <button className="btn" onClick={()=>setOn(true)}>Tonton pertandingan</button>
   <button className="row justify-center! mt-2" onClick={next}>Lewati laga ini</button>
   <button className="row justify-center!" onClick={onExit}>Keluar</button></>}</>}
