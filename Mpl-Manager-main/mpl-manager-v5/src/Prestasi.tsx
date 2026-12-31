// Achievement klub dan history hasil liga.
import {LEAGUES,Team} from './data';
import {standings,stages,weeks,Game} from './engine';
import {top,Stats} from './world';
import type {Tour} from './Intl';

export type History={season:number;league:string;rank:number;w:number;l:number;result:string};
type Data={season:number;league:string;me:number;teams:Team[];games:Game[];stats?:Stats;history?:History[];awards?:string[]};
const uniq=(a:string[])=>[...new Set(a)];
const best=(label:string,mine:string,stats?:Stats)=>[[top(stats)[0],'Pemain Terbaik'],[top(stats,true)[0],'Rookie Terbaik']]
 .flatMap(([p,t])=>p&&typeof p!=='string'&&p.team===mine?[`⭐ ${t} ${label}: ${p.name}`]:[]);

// Panggil saat liga selesai. Aman dipanggil dua kali untuk musim yang sama.
export function recordLiga<T extends Data>(x:T):T{
 const n=x.teams.length,W=weeks(n),P=stages(n),final=x.games.find(g=>g.week===W+P.length-1);
 if(!final)return x;
 const table=standings(n,x.games),at=table.findIndex(s=>s.id===x.me),mine=x.teams[x.me].name;
 const last=x.games.filter(g=>g.week>=W&&(g.a===x.me||g.b===x.me)).pop();
 let result='Tidak lolos playoff';
 if(last){const stage=P[last.week-W],won=last.winner===x.me;
  result=stage==='Grand final'?(won?'Juara':'Runner-up'):stage==='Lower final'?'Peringkat 3':stage==='Lower semifinal'?'Peringkat 4':stage==='Play-in'?'Gugur di play-in (peringkat 5-6)':'Gugur di '+stage.toLowerCase()}
 const league=LEAGUES.find(l=>l.id===x.league) as {name?:string}|undefined,name=league?.name?.replace(/ S\d+$/,'')??x.league.toUpperCase();
 const label=`${name} musim ${x.season}`;
 const entry:History={season:x.season,league:name,rank:at+1,w:table[at].w,l:table[at].l,result};
 return {...x,history:[entry,...(x.history??[]).filter(h=>h.season!==x.season)],
  awards:uniq([...(result==='Juara'?[`🏆 Juara ${label}`]:[]),...best(label,mine,x.stats),...x.awards??[]])}}

// Panggil saat Piala Samudra / World Crown selesai.
export function recordTour<T extends Data>(x:T,t:Tour):T{
 if(t.played.length<7)return x;
 const label=`${t.name} musim ${x.season}`,won=t.me>=0&&t.played[6].w===t.me;
 return {...x,awards:uniq([...(won?[`🏆 Juara ${label}`]:[]),...best(label,x.teams[x.me].name,t.stats),...x.awards??[]])}}

export function Prestasi({awards=[],history=[]}:{awards?:string[];history?:History[]}){
 return <><h2>Achievement ({awards.length})</h2>
  {awards.length?awards.map(a=><p key={a} className="row">{a}</p>):<p>Belum ada achievement.</p>}
  <h2>History liga</h2>
  {history.length?history.map(h=><p key={h.season} className="row"><span>Musim {h.season}, {h.league}<small className="block">{h.w} menang, {h.l} kalah di klasemen</small></span><span className="text-right">#{h.rank}<small className="block">{h.result}</small></span></p>):<p>Belum ada history.</p>}</>}
