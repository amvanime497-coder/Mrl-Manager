// Analisis lawan: hero andalan tiap pemain dan taktik tim.
import {HEROES,ROLES,ovr,Team} from './data';
import {TACTICS} from './engine';
import {Avatar,Crest} from './ui';

export const WIN_CHANCE=.6; // peluang tim kita menang per game
export const USE=[50,30,20];
const hash=(s:string)=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7);
// Tiga hero andalan, tetap sama untuk pemain yang sama. Draft lawan memakai daftar ini.
export function heroPool(player:string,role:number){
 const top=HEROES.map((h,i)=>i).filter(i=>HEROES[i].role===role).sort((a,b)=>HEROES[b].power-HEROES[a].power).slice(0,8);
 let n=hash(player);return [0,1,2].map(()=>{const h=top.splice(n%top.length,1)[0];n=(n*7+13)>>>0;return h})}
export const tacticOf=(team:string)=>hash(team)%TACTICS.length;

export default function Analisis({foe}:{foe:Team}){
 return <section className="panel my-3"><div className="flex items-center gap-2"><Crest name={foe.name} size={40}/><h2 className="!my-0">Analisis {foe.name}</h2></div>
  <p className="my-2">Taktik yang dipakai: <b>{TACTICS[tacticOf(foe.name)]}</b></p>
  {foe.players.slice(0,5).map((p,i)=><div key={p.name} className="row"><Avatar name={p.name} team={foe.name} size={36}/>
   <span className="flex-1">{p.name} <small>({ROLES[i]}, OVR {ovr(p)})</small>
   <small className="block">{heroPool(p.name,i).map((h,k)=>`${HEROES[h].name} ${USE[k]}% (power ${HEROES[h].power})`).join(', ')}</small></span></div>)}
 </section>}
