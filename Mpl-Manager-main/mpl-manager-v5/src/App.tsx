import PlayoffWatch from './PlayoffWatch';
import {useState,useRef,useEffect} from 'react';
import {LEAGUES,HEROES,ROLES,CLASSES,MAPS,ACTIVE_MAP,makeTeams,ovr,Team} from './data';
import {weeks,simulate,simulateBO3,SERIES,needFor,fixtures,standings,autoPick,counters,TACTICS,Game,Result} from './engine';
import Squad from './Squad';
import Diskusi from './Diskusi';
import Analisis,{tacticOf,WIN_CHANCE} from './Analisis';
import Offseason,{Off,newOff,fixNames} from './Offseason';
import {recordLiga,recordTour,History} from './Prestasi';
import Menu from './Menu';
import {isDemo} from './Account';
import {gantiNama} from './rename';
import {Crest,Tile,Avatar} from './ui';
import Match from './Match';
import Draft from './Draft';
import Watch,{Cup} from './Watch';
import {Tour,Bracket,ROUND,createTour,tourName,pair,finished,champion,alive,myTurn,advance,skip,finishAll} from './Intl';
import Huddle,{Plan} from './Huddle';
import {Risk,sponsorWeek} from './Sponsor';
import {HEROES as H} from './data';
import {applyPatch,newPatch,Room,Leagues,SPONSOR_Q,Potw,best} from './Season';
import {stages} from './engine';
import Board from './Board';
import {makeWorld,record,top,Stats} from './world';
import {sumPts} from './engine';
import Manage from './ClubScreen';
import {upgrade,weekly,train,endSeason,Club} from './manage';
type Career=Club&{off?:Off;tour?:Tour;history?:History[];awards?:string[];manager?:string;focus?:number;slot:number;league:string;me:number;teams:Team[];week:number;games:Game[];money:number;fans:number;rep:number;champs:string[];season:number;news:string[];pendingSocial?:boolean;apologyDue?:boolean;rosterVersion?:number;intlDone?:string;stats?:Stats;world?:Record<string,Team[]>;l2?:Record<string,Stats>;patch?:Record<string,number>;patchKey?:number;sponsorKey?:number;talked?:string;scrim?:{key:string;n:number};scrimLog?:string[];potw?:{w:number;name:string;team:string;pts:number}[]};
const seeded=(s:number)=>()=>(s=(s*16807)%2147483647)/2147483647;
const key=(s:number)=>(isDemo()?'mpl-demo-save-':'mpl2-save-')+s;
const load=(s:number):Career|null=>{try{const raw=JSON.parse(localStorage.getItem(key(s))!);if(!raw)return null;const d=fixNames(upgrade(gantiNama(raw)) as Career);if(d.league==='id'&&d.rosterVersion!==19){d.teams=makeTeams('id');d.rosterVersion=19;localStorage.setItem(key(s),JSON.stringify(d))}return d}catch{return null}};
export default function App(){
 const [page,setPage]=useState('menu'),[c,setC]=useState<Career|null>(null),[slot,setSlot]=useState(1),[league,setLeague]=useState('');
 const [champ,setChamp]=useState({step:0,title:'',mvp:''});
 const [picks,setPicks]=useState<number[]>([]),[ban,setBan]=useState<number[]>([]),[tac,setTac]=useState(0),[mapId,setMapId]=useState(-1),[talkStep,setTalkStep]=useState(0),[talkScore,setTalkScore]=useState(0),[talkFans,setTalkFans]=useState(0);
 const [match,setMatch]=useState<{r:Result;names:string[];heroes:string[];tac:number[]}|null>(null);
 const [series,setSeries]=useState<Result[]>([]);
 const [scrim,setScrim]=useState<Team|null>(null),sim=useRef<{args:[Team,Team,number[][],number[]];seed:number;changes:{min:number;t:number}[]}|null>(null);
 const huddle=useRef<Plan|null>(null);
 const [cup,setCup]=useState<{title:string;team:string}|null>(null);
 const save=(x:Career)=>{setC(x);try{localStorage.setItem(key(x.slot),JSON.stringify(x))}catch{alert('Gagal menyimpan: penyimpanan browser penuh atau diblokir.')}};
 useEffect(()=>{if(!c||c.tour||c.intlDone||c.week<=weeks(c.teams.length)+stages(c.teams.length).length-1)return;
  const g=c.games.find(g=>g.week===weeks(c.teams.length)+stages(c.teams.length).length-1);if(!g)return;
  const inFinal=g.a===c.me||g.b===c.me,mine=c.teams[c.me];
  const reps=inFinal?[c.teams[g.a],c.teams[g.b]]:standings(c.teams.length,c.games).map(s=>c.teams[s.id]).filter(t=>t.name!==mine.name).slice(0,2);
  save({...c,tour:createTour(c.season,c.league,reps,inFinal?mine:undefined)});
 },[c]);
 useEffect(()=>{if(c&&c.week>weeks(c.teams.length)+stages(c.teams.length).length-1&&c.off?.season!==c.season)save({...c,off:newOff(c)})},[c]);
 // Data tim liga lain harus selalu ada (dipakai Transfer dan halaman Liga).
 useEffect(()=>{if(!c)return;const ids=['mdl','lignas','mdlph','malmy',...LEAGUES.map(l=>l.id).filter(id=>id!==c.league)];
  if(ids.every(id=>c.world?.[id]?.length))return;const n=makeWorld(c.league);save({...c,l2:c.l2??n.l2,world:{...n.world,...c.world}})},[c]);
 const Back=({to}:{to:string})=><button className="text-sky-300" onClick={()=>setPage(to)}>Kembali</button>;
 const Row=(p:{l:React.ReactNode;r?:React.ReactNode;on?:()=>void;sel?:boolean;off?:boolean})=>p.on?<button disabled={p.off} className={'row '+(p.sel?'sel':'')} onClick={p.on}><span>{p.l}</span><span>{p.r}</span></button>:<div className={'row '+(p.sel?'sel':'')}><span>{p.l}</span><span>{p.r}</span></div>;
 let body:React.ReactNode;const W=c?weeks(c.teams.length):0;
 const fx=c?fixtures(c.week,c.games,c.teams.length):[],mine=c?fx.find(f=>f.includes(c.me)):undefined,opp=c&&mine?mine.find(x=>x!==c.me)!:-1;
 ACTIVE_MAP.id=mapId;
 SERIES.need=c&&!scrim&&c.week>=W?needFor(stages(c.teams.length)[c.week-W]):2;
 function playWeek(user?:Result,base?:Career,pre?:Result[]){const x=base??c!;const games=[...x.games],news=[...x.news];let {money,fans}=x;let ligaLog:any[]=(x as any).ligaLog??[];let rep=x.rep;let pendingSocial=!!x.pendingSocial,apologyDue=!!x.apologyDue;let won:boolean|null=null;let stats:Stats=x.stats??{};const rs:Result[]=[];
  fx.forEach((f,fi)=>{const isMine=f===mine;const [a,b]=isMine?[x.me,opp]:f;const r=isMine?user!:pre?.[fi]??simulateBO3(x.teams[a],x.teams[b]);
   rs.push(r);stats=record(stats,[x.teams[a],x.teams[b]],r.pts??{},r.mvp);const last=r.events[r.events.length-1];games.push({week:x.week,a,b,winner:r.winner?b:a,score:r.gameScores?.reduce((acc,g)=>[acc[0]+g[0],acc[1]+g[1]],[0,0])??last.kills});
   if(isMine){const win=r.winner===0;won=win;fans+=win?500:-100;const sc=games[games.length-1].score,liga=r.gameScores?(win?(sc[1]===0?24:14):(sc[0]>0?7:0)):(win?24:0);money+=liga;ligaLog=[{s:x.season,w:x.week+1,t:x.teams[opp].name,sc:sc.join('-'),v:liga},...ligaLog];news.unshift(`${x.teams[x.me].name} ${win?'menang':'kalah'} vs ${x.teams[opp].name}. Uang liga +${liga} juta. MVP: ${r.mvp}`)}});
  if(pendingSocial){rep=Math.max(0,rep-8);fans=Math.max(0,fans-1200);news.unshift('BESOK PAGI — VIRAL: Potongan wawancara pemain menuai kritik di media sosial. Reputasi klub turun 8 poin; fans berkurang 1.200.');pendingSocial=false;apologyDue=true;}
  const f=weekly(x,won);money+=f.income;const {note,...sp}=sponsorWeek(x,won);if(note)news.unshift(note);const champs=[...x.champs];
  if(x.week===weeks(x.teams.length)+stages(x.teams.length).length-1){money-=f.cost;news.unshift(`Liga selesai: gaji pemain, pelatih, dan fasilitas dibayar ${f.cost} juta`)}
  if(x.week===weeks(x.teams.length)+stages(x.teams.length).length-1){const n=x.teams[games[games.length-1].winner].name;champs.push(`Musim ${x.season}: ${n}`);if(n===x.teams[x.me].name){money+=1000;fans+=5000}news.unshift(`${n} juara grand final`)}
  const teams=x.teams.map((t,i)=>i!==x.me?t:{...t,players:t.players.map((p,n)=>{const s=n<5,q=train(p,x.facility,x.focus);
   return {...q,cond:Math.max(80,Math.min(100,(p.cond??90)+(s?-3:18))),morale:Math.max(55,Math.min(99,(p.morale??65)+(won===null?0:s?(won?5:-3):-2))),apps:(p.apps??0)+(s&&mine?1:0),mvp:(p.mvp??0)+(mine&&user?.mvp===p.name&&won&&s?1:0)}})});
  save(recordLiga({...x,...sp,...{ligaLog},potw:rs.length?[best(rs,x.teams,x.week),...x.potw??[]]:x.potw,stats,teams,games,money,fans,rep,champs,news:news.slice(0,15),pendingSocial,apologyDue,week:x.week+1}))}
 const tour=c?.tour;
 const day=tour?.played.length??0;
 const ourDay=!!tour&&myTurn(tour);
 const foe=c?(scrim??(ourDay?tour!.teams[pair(tour!,day).find(i=>i!==tour!.me)!]:c.teams[opp])):undefined;
 // Simpan hasil bracket; bila tim kita gugur/juara atau turnamen selesai, beri hadiah dan catat juara.
 function saveTour(next:Tour){const x=c!,old=x.tour!;let {money,fans,intlDone}=x;const news=[...x.news],champs=champion(next);
  const p=next.played[next.played.length-1];
  news.unshift(`${next.name} hari ${next.played.length}: ${next.teams[p.w].name} menang ${Math.max(...p.score)}-${Math.min(...p.score)} atas ${next.teams[p.w===p.a?p.b:p.a].name}`);
  if(alive(old)&&!alive(next)){money+=200;fans+=1000;news.unshift(`${x.teams[x.me].name} tersingkir dari ${next.name}`)}
  if(champs){const won=next.me>=0&&next.played[6].w===next.me;if(won){money+=2000;fans+=10000}
   intlDone=`${next.name} musim ${x.season}: ${champs.name} JUARA DUNIA${won?' (tim Anda!)':''}`;news.unshift(intlDone);setCup({title:next.name,team:champs.name})}
  save(recordTour({...x,tour:next,money,fans,intlDone,news:news.slice(0,15)},next))}
 applyPatch(c?.patch);
 const P=c?stages(c.teams.length):[],END=W+P.length-1;
 const mineGames=c?c.games.filter(g=>g.a===c.me||g.b===c.me):[];
 const pressure=!!c&&mineGames.length>=2&&mineGames.slice(-2).every(g=>g.winner!==c.me)&&c.sponsorKey!==c.season*100+mineGames.length;
 const halftime=!!c&&c.week===W/2&&c.patchKey!==c.season;
 if(page==='menu')body=<Menu load={load} onLoad={s=>{setC(load(s));setPage('home')}} onDelete={s=>{localStorage.removeItem(key(s));setC(null)}}
  onStart={(slot,league,me,teams,manager)=>{save(upgrade({slot,league,me,teams,manager,rosterVersion:19,week:0,games:[],money:1000,fans:10000,rep:50,champs:[],season:1,news:[`Manajemen menyambut Anda, ${manager}. Target musim ini: lolos playoff.`]} as unknown as Career));setPage('home')}}/>;
 else if(c){const team=c.teams[c.me];
  if(page==='home'){const played=c.games.filter(g=>g.a===c.me||g.b===c.me).slice(-5);
  body=<><header className="flex items-center gap-3 my-2"><Crest name={team.name} size={56}/><div className="flex-1"><h1>{team.name}</h1><p>Musim {c.season}, {c.week<W?`leg ${c.week<W/2?1:2}, pekan ${c.week+1} dari ${W}`:c.week<=END?P[c.week-W]:'selesai'}</p></div><Back to="menu"/></header><p className="mb-2">Manajer: {c.manager??'Anda'}</p>
   <section className="panel text-center">{mine?<div className="flex items-center justify-around my-2">{[team.name,c.teams[opp].name].map(n=><div key={n} className="w-32 flex flex-col items-center"><Crest name={n} size={72}/><b>{n}</b></div>)}</div>:<><p className="my-3">Tidak ada laga untuk tim Anda.</p>{c.week>=W&&fx.length>0&&<button className="btn mb-2" onClick={()=>setPage('playoff')}>Tonton playoff sebagai penonton</button>}</>}
    {(c as any).risk?<Risk c={c} save={save}/>:pressure?<><p className="my-2 font-bold">Sponsor: "Kok kalah terus? Apa solusinya?"</p>{[...SPONSOR_Q].sort((a,b)=>(a[0].length*c.week)%7-(b[0].length*c.week)%7).map(([t,rep,money])=><button key={t} className="row" onClick={()=>save({...c,sponsorKey:c.season*100+mineGames.length,rep:Math.max(0,Math.min(100,c.rep+rep)),money:c.money+money,news:[rep>0?'Sponsor menerima rencana Anda.':'Sponsor kecewa. Reputasi dan dana turun.',...c.news]})}>{t}</button>)}</>:halftime?<><p className="my-2">Leg 1 selesai. Tim libur, berdiskusilah di menu Skuad.</p><button className="btn" onClick={()=>{const patch=newPatch(),list=Object.entries(patch).map(([h,d])=>`${h} ${d>0?'buff':'nerf'}`).join(', ');save({...c,patch,patchKey:c.season,news:[`Patch baru: ${list}`,...c.news],teams:c.teams.map(t=>({...t,players:t.players.map(p=>({...p,cond:100}))}))})}}>Rilis patch paruh musim</button></>:ourDay?<><p className="my-2 font-bold">{tour!.name} hari {day+1}: {ROUND(day)} vs {foe!.name}</p><button className="btn" onClick={()=>{setSeries([]);setMatch(null);setMapId(Math.floor(Math.random()*MAPS.length));setPage('map')}}>Masuk ke draft</button></>:c.week>END?<>{tour&&!finished(tour)&&<><p className="my-2 font-bold">{tour.name} hari {day+1}: {ROUND(day)}<span className="block">{pair(tour,day).map(i=>tour.teams[i].name).join(' vs ')}</span></p><button className="btn mb-2" onClick={()=>setPage('watch')}>Tonton {tour.name}</button><button className="btn mb-2" onClick={()=>saveTour(skip(tour))}>Skip ke hari berikutnya</button></>}{!(tour&&alive(tour)&&!finished(tour))&&<button className="btn" onClick={()=>{const all=tour&&finishAll(tour),done=c.intlDone??(all?`${all.name} musim ${c.season}: ${champion(all)!.name} JUARA DUNIA`:`${tourName(c.season)} musim ${c.season}: tidak tercatat`);const rec=recordLiga(c),x=all?recordTour(rec,all):rec;save({...endSeason(x),champs:[...c.champs,done,...[[top(c.stats)[0],'Pemain Terbaik'],[top(c.stats,true)[0],'Rookie Terbaik'],[top(all?.stats)[0],`Pemain Terbaik ${all?.name}`]].flatMap(([p,t])=>p&&typeof p!=='string'?[`${t} musim ${c.season}: ${p.name} (${p.team})`]:[])],stats:{},potw:[],patch:{},sponsorKey:undefined,mdl:undefined,intlDone:undefined,tour:undefined,week:0,games:[]} as any)}}>Mulai musim baru</button>}</>:c.apologyDue?<button className="btn" onClick={()=>setPage('apology')}>Konferensi pers: permintaan maaf pemain</button>:mine?<button className="btn" onClick={()=>{setSeries([]);setMatch(null);setMapId((prev)=>{const choices=MAPS.map(m=>m.id).filter(x=>x!==prev);return choices[Math.floor(Math.random()*choices.length)]});setPage('map')}}>Masuk ke draft</button>:<button className="btn" onClick={()=>playWeek()}>Simulasikan babak ini</button>}</section>
   {c.week>END&&c.off&&<button className="btn my-2" onClick={()=>setPage('daftar')}>Pendaftaran & permintaan pemain{c.off.requests.length?` (${c.off.requests.length} permintaan)`:''}</button>}
   {tour&&c.week>END&&<Bracket t={tour}/>}
   <div className="grid grid-cols-3 gap-2 my-3">{[['Kas',c.money+' jt'],['Fans',c.fans.toLocaleString('id')],['Reputasi',c.rep]].map(([k,v])=><div key={k} className="panel text-center"><small>{k}</small><b className="num block text-3xl">{v}</b></div>)}</div>
   <div className="flex items-center gap-1">Form: {played.map((g,i)=><span key={i} className={'w-7 text-center rounded text-black font-bold '+(g.winner===c.me?'bg-teal-300':'bg-rose-400')}>{g.winner===c.me?'M':'K'}</span>)}{!played.length&&'belum ada laga'}</div>
   {mine&&c.week<=END&&(()=>{const o=c.teams[opp],star=[...o.players.slice(0,5)].sort((x,y)=>ovr(y)-ovr(x))[0],s=standings(c.teams.length,c.games),at=s.findIndex(x=>x.id===opp);return <section className="panel my-3"><h2 className="!mt-0">Laporan lawan</h2><p>{o.name}, peringkat {at+1}, {s[at].w} menang {s[at].l} kalah</p><div className="flex items-center gap-3 mt-2"><Avatar name={star.name} team={o.name} size={56}/><span>Pemain kunci: {star.name}<small className="block">{star.role}, OVR {ovr(star)}</small></span></div></section>})()}
   <h2>Kotak masuk</h2>{c.news.length?c.news.slice(0,6).map((n,i)=><p key={i} className="row">{n}</p>):<p>Mainkan laga pertama untuk memunculkan berita.</p>}</>}
  if(page==='manage')body=<><Back to="home"/><h2>Manajemen klub</h2><Manage c={c} save={save}/></>;
  if(page==='roster')body=<>{(mine&&c.week<=END||ourDay)&&foe&&<Analisis foe={foe}/>}<Room c={c} save={save} onScrim={f=>{setScrim(f);setSeries([]);setMatch(null);setMapId(Math.floor(Math.random()*MAPS.length));setPage('draft')}}/><Diskusi players={team.players.map(p=>p.name)} onAgree={i=>{const k=`${c.season}-${c.week}`,d=(c as any).chat,n=d?.key===k?d.n:0;if(n>=3)return '';
     save({...c,chat:{key:k,n:n+1},teams:c.teams.map((t,j)=>j!==c.me?t:{...t,players:t.players.map((p,m)=>m===i?{...p,morale:Math.min(99,(p.morale??70)+2)}:p)})} as any);return '(Moral +2)'}}/><Squad players={team.players} focus={c.focus??0} onFocus={focus=>save({...c,focus})} onSwap={i=>{const ps=[...team.players],same=ps.findIndex((q,k)=>k<5&&q.role===ps[i].role),j=same>=0?same:(i-5)%5;[ps[i],ps[j]]=[ps[j],ps[i]];save({...c,teams:c.teams.map((t,k)=>k===c.me?{...t,players:ps}:t)})}}/></>;
  if(page==='fix')body=<><Back to="home"/><h2>Jadwal tim Anda</h2>{[...Array(W+P.length).keys()].map(w=>{if(w>c.week&&w>=W)return null;const f=fixtures(w,c.games,c.teams.length).find(f=>f.includes(c.me));if(!f)return null;const g=c.games.find(g=>g.week===w&&(g.a===c.me||g.b===c.me));return <Row key={w} l={`${w<W?'Pekan '+(w+1):P[w-W]}: ${c.teams[f.find(x=>x!==c.me)!].name}`} r={g?(g.winner===c.me?'Menang':'Kalah'):'Belum'}/>})}</>;
  if(page==='table')body=<><Potw list={c.potw??[]}/><Board teams={c.teams} games={c.games} stats={c.stats??{}} hideBest/><h2>Klasemen</h2><div className="row"><b className="flex-1">Tim</b><b>M - K</b><b className="w-10 text-right">+/-</b></div>{standings(c.teams.length,c.games).map((s,i)=><div key={s.id} className={'row '+(s.id===c.me?'sel':'')} style={{borderLeft:`4px solid ${i<6?'var(--teal)':'transparent'}`}}><span className="w-5">{i+1}</span><Crest name={c.teams[s.id].name} size={28}/><span className="flex-1">{c.teams[s.id].name}</span><b>{s.w} - {s.l}</b><span className="w-10 text-right">{s.diff}</span></div>)}{([['Pemain terbaik',top(c.stats)],['Rookie terbaik (maks. 19 tahun)',top(c.stats,true)]] as const).map(([t,l])=><div key={t}><h2>{t}</h2>{l.length?l.map((p,i)=><p key={p.name+p.team} className="row"><span>{i+1}. {p.name}<small className="block">{p.team}, {p.age} th</small></span><span>{p.pts} poin, {p.mvp} MVP</span></p>):<p>Belum ada data.</p>}</div>)}<Leagues c={c}/><h2>Sejarah juara</h2>{c.champs.length?c.champs.map(x=><p className="row" key={x}>{x}</p>):<p>Belum ada juara.</p>}</>;
  if(page==='apology')body=<><Back to="home"/><h2>Konferensi pers permintaan maaf</h2><section className="panel mb-3"><p className="text-rose-300 font-bold">Klip wawancara kemarin viral di media sosial.</p><p className="my-2">Reputasi klub sedang terdampak. Pemain harus memberikan klarifikasi sebelum pertandingan berikutnya.</p></section><Row l="Saya meminta maaf kepada rekan setim, fans, dan lawan. Pernyataan kemarin tidak pantas." on={()=>{save({...c,rep:Math.min(100,c.rep+7),fans:c.fans+300,apologyDue:false,pendingSocial:false,news:['Pemain menyampaikan permintaan maaf secara terbuka. Fans menyambut positif. ',...c.news].slice(0,15)});setPage('home')}}/><Row l="Ucapan saya dipotong, tetapi saya bertanggung jawab dan akan membuktikannya." on={()=>{save({...c,rep:Math.min(100,c.rep+3),fans:c.fans+100,apologyDue:false,pendingSocial:false,news:['Pemain memberi klarifikasi dan berjanji memperbaiki sikap.',...c.news].slice(0,15)});setPage('home')}}/><Row l="Saya tidak perlu meminta maaf. Fans terlalu sensitif." on={()=>{save({...c,rep:Math.max(0,c.rep-8),fans:Math.max(0,c.fans-500),apologyDue:false,pendingSocial:false,news:['Kontroversi berlanjut setelah pemain menolak meminta maaf.',...c.news].slice(0,15)});setPage('home')}}/></>;
  if(page==='map')body=<><Back to="home"/><h2>Map dipilih secara acak</h2><section className="panel text-center my-3"><div className="text-5xl mb-2">🗺️</div><h1>{MAPS[mapId].name}</h1><p>{MAPS[mapId].desc}</p><p className="text-xs opacity-70 mt-2">Map ditentukan secara acak sebelum draft dimulai dan berlaku untuk pertandingan ini.</p><button className="btn mt-4" onClick={()=>setPage('draft')}>Lanjut ke draft pick</button></section></>;
  if(page==='draft'){const o=foe!,score=[0,1].map(k=>series.filter(g=>g.winner===k).length);
   body=<>{!series.length&&<button className="text-sky-300" onClick={()=>{setScrim(null);setPage('home')}}>Kembali</button>}{scrim&&<p className="text-amber-300">Scrim BO1, tidak masuk klasemen</p>}{series.length>0&&huddle.current&&<p className="panel my-2 text-amber-300">Saran pemain: tinggalkan {H[huddle.current.weak].name}{huddle.current.alt>=0?`, pakai ${H[huddle.current.alt].name}`:''}. Tutup {H[huddle.current.threat].name}. Taktik {huddle.current.tactic===3?'Ambush':'1-2-2'}.</p>}<Draft key={series.length} team={team} opp={o} game={series.length+1} score={score}
    onSwap={(a,b)=>{const ps=[...team.players];[ps[a],ps[b]]=[ps[b],ps[a]];save({...c,teams:c.teams.map((t,k)=>k===c.me?{...t,players:ps}:t)})}}
    onStart={(p,t,boost)=>{const hp=series.length?huddle.current:null;let extra=0,note='';if(hp){const ok=[!p[0].includes(hp.weak)&&(hp.alt<0||p[0].includes(hp.alt)),!p[1].includes(hp.threat),t===hp.tactic];extra=ok.reduce((v,o)=>v+(o?.8:-.5),0);note='Rencana ruang ganti: '+['ganti hero','tutup ancaman','taktik'].map((n,i)=>`${n} ${ok[i]?'dijalankan':'diabaikan'}`).join(', ')+'. '}const seed=1+Math.floor(Math.random()*2e9);sim.current={args:[{...team,bonus:(team.bonus??0)+boost+extra,plan:hp?.plan,orders:hp?.orders,human:true} as Team,o,p,[t,tacticOf(o.name)]],seed,changes:[]};
     // Tentukan dulu siapa yang menang (60:40), lalu cari jalannya pertandingan yang sesuai.
     // Jawaban ruang ganti menggeser peluang 3% per jawaban.
     ACTIVE_MAP.id=mapId;let g=simulate(...sim.current.args,seeded(seed));if(note)g.events[0].text=note+g.events[0].text;const all=[...series,g];setSeries(all);
     setMatch({tac:[t,tacticOf(o.name)],names:[team.name,o.name],heroes:p.flat().map(h=>HEROES[h].name),r:{...g,need:SERIES.need,pts:sumPts(all),events:g.events.map(e=>({...e,game:all.length})),gameScores:all.map(x=>[x.winner===0?1:0,x.winner===1?1:0])}});setPage('match')}}/></>}
  const next=()=>{if(!scrim&&[0,1].every(k=>series.filter(g=>g.winner===k).length<2)){setPage('draft');return}
    if(scrim){const wins=series.filter(g=>g.winner===0).length,win=wins>=1,d=win?6:0;
     const line=`${win?'Menang':'Kalah'} vs ${scrim.name}, kill ${series[0].events[series[0].events.length-1].kills.join('-')}${win?'. Moral starter +6':''}`;
     save({...c,scrimLog:[line,...c.scrimLog??[]].slice(0,5),teams:c.teams.map((t,k)=>k!==c.me?t:{...t,players:t.players.map((p,i)=>i<5?{...p,morale:Math.max(30,Math.min(99,(p.morale??70)+d)),cond:Math.max(40,(p.cond??90)-5),team:Math.min(99,p.team+(Math.random()<.3?1:0))}:p)})});
     setScrim(null);setMatch(null);setPage('roster');return}
    if(ourDay){const t=tour!,first=pair(t,day)[0]===t.me;
     const games=first?series:series.map(g=>({...g,winner:g.winner?0:1}));
     const done=advance({...t,teams:t.teams.map((x,i)=>i===t.me?team:x)},games);
     const won=finished(done)&&done.played[6].w===done.me;saveTour(done);setMatch(null);
     if(won){setChamp({step:0,title:done.name,mvp:series[series.length-1].mvp});setPage('champ')}else setPage('home');return}
    setTalkStep(0);setTalkScore(0);setTalkFans(0);setPage('talk')};
  if(page==='match'&&match)body=<Match result={match.r} names={match.names} heroes={match.heroes} tac={match.tac} players={[team.players.slice(0,5).map(p=>p.name),foe!.players.slice(0,5).map(p=>p.name)]} mapId={mapId} onTactic={scrim?(t,min)=>{const s=sim.current!;s.changes=[...s.changes.filter(x=>x.min<min),{min,t}];ACTIVE_MAP.id=mapId;const g=simulate(...s.args,seeded(s.seed),s.changes),all=[...series.slice(0,-1),g];setSeries(all);
     setMatch({...match,r:{...g,need:SERIES.need,events:g.events.map(e=>({...e,game:all.length})),pts:sumPts(all),gameScores:all.map(x=>[x.winner===0?1:0,x.winner===1?1:0])}})}:undefined} onDone={()=>{if(scrim||[0,1].some(k=>series.filter(g=>g.winner===k).length>=SERIES.need)){huddle.current=null;next()}else{if(SERIES.need>2)setMapId(m=>(m+1)%4);setPage('huddle')}}}/>;
  if(page==='playoff'&&c&&!mine&&fx.length){const list=stages(c.teams.length),k=c.week-W;body=<PlayoffWatch key={c.week} label={list[k]} pairs={fx.map(f=>f.map(i=>c.teams[i]))} onExit={()=>setPage('home')} onDone={rs=>{playWeek(undefined,undefined,rs);if(k===list.length-1){const champ=c.teams[fx[0][rs[0].winner]].name;setCup({title:'MRL',team:champ})}setPage('home')}}/>}
  if(page==='watch'&&tour&&!finished(tour)&&!ourDay)body=<Watch key={day} title={tour.name} label={`Hari ${day+1}, ${ROUND(day)}`} teams={pair(tour,day).map(i=>tour.teams[i])} onExit={()=>setPage('home')} onDone={games=>{saveTour(advance(tour,games));setPage('home')}}/>;
  if(page==='daftar'&&c.off)body=<Offseason c={c} save={save} onBack={()=>setPage('home')}/>;
  if(page==='champ'){
   // Sesi wawancara juara: tiga pertanyaan, jawaban memengaruhi reputasi dan fans.
   const Q:[string,string,[string,number,number][]][]=[
    ['Manajer',`Selamat, ${team.name} juara ${champ.title}! Apa rasanya?`,[['Ini untuk semua fans yang percaya sejak awal.',3,2500],['Hasil kerja keras pemain dan staf, saya bangga.',5,1200],['Sudah saya duga, lawan bukan level kami.',-4,1800]]],
    [champ.mvp,'Momen apa yang paling menentukan di grand final?',[['Kekompakan tim, kami tidak panik saat tertinggal.',4,1500],['Draft dan arahan pelatih sangat membantu.',4,1000],['Saya sendiri yang gendong.',-3,2000]]],
    ['Manajer','Apa target tim setelah gelar ini?',[['Mempertahankan gelar, latihan mulai lagi.',4,1500],['Istirahat dulu, pemain pantas mendapatkannya.',2,800],['Membangun dinasti, semua gelar kami incar.',1,2500]]]];
   const [who,question,answers]=Q[champ.step];
   body=<><h2>Wawancara juara {champ.title}</h2><section className="panel mb-3"><small>Pertanyaan {champ.step+1} dari {Q.length}, dijawab {who}</small><p className="font-bold my-1">{question}</p></section>
    {answers.map(([text,rep,fans])=><button key={champ.step+text} className="row" onClick={()=>{const last=champ.step===Q.length-1;
     save({...c!,rep:Math.max(0,Math.min(100,c!.rep+rep)),fans:c!.fans+fans,news:[`Wawancara juara ${champ.title}, ${who}: "${text}"`,...c!.news].slice(0,15)});
     if(last)setPage('home');else setChamp({...champ,step:champ.step+1})}}>{text}</button>)}</>}
  if(page==='huddle'&&match){const h=match.heroes.map(n=>HEROES.findIndex(x=>x.name===n));body=<Huddle key={series.length} label="Lanjut ke draft" events={match.r.events} mine={h.slice(0,5)} theirs={h.slice(5)} players={team.players.slice(0,5).map(p=>p.name)} lost={series[series.length-1]?.winner===1} onNext={b=>{huddle.current=b;next()}}/>}
  if(page==='talk'&&match){
   const finish=(score:number,fanDelta=0)=>{const before=c!;let rep=before.rep+score;let fans=before.fans+fanDelta;let pendingSocial=!!before.pendingSocial;let apologyDue=!!before.apologyDue;
    if(apologyDue){apologyDue=false;pendingSocial=false;}
    else if(score<=-3){pendingSocial=true;}
    const updated={...before,rep:Math.max(0,Math.min(100,rep)),fans,apologyDue,pendingSocial};playWeek(match.r,updated);setMatch(null);setPage('home')};
   const questions=[
    {q:'Apa evaluasi utama setelah pertandingan ini?',a:[['Kami akan evaluasi objektif dan memperbaiki komunikasi.',2,0],['Semua sudah bermain sesuai rencana.',0,0],['Kekalahan ini sepenuhnya salah rekan setim.',-4,-500]]},
    {q:'Bagaimana Anda menanggapi kritik dari fans?',a:[['Kritik mereka penting. Kami akan membuktikan lewat performa.',2,250],['Fans tidak perlu ikut campur urusan tim.',-4,-700],['Kami menghargai dukungan dalam kondisi apa pun.',1,150]]},
    {q:'Apa target untuk pertandingan berikutnya?',a:[['Fokus latihan, disiplin draft, dan bermain sebagai tim.',2,250],['Kami pasti menang mudah, lawan bukan ancaman.',-3,500],['Kami akan berjuang dan belajar dari hasil hari ini.',1,150]]}
   ];
const q=questions[talkStep];body=<><h2>Wawancara pascapertandingan</h2><div className="panel mb-3"><div className="flex justify-between text-xs opacity-70"><span>Media day</span><span>Pertanyaan {talkStep+1} / 3</span></div><h3 className="font-bold text-lg mt-2">{q.q}</h3><p className="text-xs opacity-70 mt-1">Jawaban akan memengaruhi reputasi, dukungan fans, dan pemberitaan klub.</p></div>{[...q.a].sort((a,b)=>(a[0] as string).length%7-(b[0] as string).length%7).map(([answer,score,fan],i)=><Row key={i} l={answer as string} on={()=>{const total=talkScore+(score as number),totalFans=talkFans+(fan as number);if(talkStep<2){setTalkScore(total);setTalkFans(totalFans);setTalkStep(talkStep+1)}else finish(total,totalFans)}}/>)}<p className="text-xs opacity-60 mt-3">Jawaban buruk dapat menjadi potongan viral. Jika reputasi terkena skandal, pemain akan mendapat kesempatan meminta maaf pada wawancara pertandingan berikutnya.</p></>
  }
 }
 return <main className="mx-auto max-w-md p-3 pb-24">{cup&&<Cup {...cup} onClose={()=>setCup(null)}/>}{body}{c&&!['menu','new','draft','match','talk','map','apology','huddle','watch','playoff','champ','daftar'].includes(page)&&<nav className="fixed bottom-0 inset-x-0 flex bg-slate-950 border-t border-slate-700" style={{paddingBottom:'env(safe-area-inset-bottom)'}}>
 {[['home','Beranda'],['roster','Skuad'],['manage','Klub'],['fix','Jadwal'],['table','Liga']].map(([p,l])=><button key={p} className={'flex-1 py-2 '+(page===p?'sel':'')} onClick={()=>{if((p==='manage'||p==='table'||p==='roster')&&!c.l2){const n=makeWorld(c.league),l2w=Object.fromEntries(['mdl','lignas','mdlph','malmy'].map(k=>[k,n.world[k]]));save({...c,l2:n.l2,world:{...n.world,...c.world,...l2w}})}setPage(p)}}>{l}</button>)}</nav>}</main>}
