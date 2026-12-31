import {useState} from 'react';
import {LEAGUES,makeTeams,ovr,Team} from './data';
import {Crest,Avatar} from './ui';
import Account,{getProfile} from './Account';
type Save={manager?:string;me:number;season:number;teams:Team[];champs:string[]}|null;
export default function Menu({load,onLoad,onStart,onDelete}:{load:(s:number)=>Save;onLoad:(s:number)=>void;onStart:(slot:number,league:string,me:number,teams:Team[],manager:string)=>void;onDelete:(s:number)=>void}){
 const [step,setStep]=useState('home'),[name,setName]=useState(''),[slot,setSlot]=useState(1),[league,setLeague]=useState(''),[teams,setTeams]=useState<Team[]>([]),[me,setMe]=useState(-1),[del,setDel]=useState(0),[keys,setKeys]=useState(false),[profile,setProfile]=useState(getProfile);
 const saves=[1,2,3].map(s=>({s,d:load(s)})),used=saves.filter(x=>x.d),free=saves.find(x=>!x.d);
 const back=(to:string)=><button className="text-sky-300" onClick={()=>setStep(to)}>Kembali</button>;
 const big=(t:string,sub:string,on:()=>void,off=false)=><button disabled={off} className="panel w-full text-left my-2" onClick={on}><b className="num text-2xl block">{t}</b><small>{sub}</small></button>;
 if(!profile)return <Account profile={null} onProfile={p=>{setProfile(p);setStep('home')}}/>;
 if(step==='account')return <>{back('home')}<Account profile={profile} onProfile={setProfile}/></>;
 if(step==='home')return <><div className="text-center py-10"><div className="flex justify-center gap-2 mb-4">{LEAGUES[0].teams.slice(0,5).map(n=><Crest key={n} name={n}/>)}</div><h1 className="!text-6xl">MRL Manager</h1><p>Bangun dinasti Land of Down Anda</p></div>
  {used[0]&&big('Lanjutkan',`${used[0].d!.teams[used[0].d!.me].name}, musim ${used[0].d!.season}`,()=>onLoad(used[0].s))}
  {big('Karier baru',free?'Buat profil manajer dan pilih klub':'Semua slot terisi, hapus satu dulu',()=>{setSlot(free!.s);setStep('profile')},!free)}
  {big('Muat karier',`${used.length} dari 3 slot terisi`,()=>setStep('load'),!used.length)}
  {big('Hall of Fame','Daftar juara dari semua karier',()=>setStep('fame'))}
  {big('Akun & data',profile.type==='demo'?'Mode demo: keluar':`${profile.name}: ekspor, impor, keluar`,()=>setStep('account'))}</>;
 if(step==='load')return <>{back('home')}<h2>Muat karier</h2>{used.map(({s,d})=><div key={s} className="panel my-2"><button className="row" onClick={()=>onLoad(s)}><Crest name={d!.teams[d!.me].name}/><span className="flex-1">{d!.teams[d!.me].name}<small className="block">{d!.manager??'Manajer'}, musim {d!.season}</small></span></button><button className="text-rose-300" onClick={()=>{if(del===s){onDelete(s);setDel(0)}else setDel(s)}}>{del===s?'Ketuk lagi untuk hapus permanen':'Hapus'}</button></div>)}</>;
 if(step==='fame')return <>{back('home')}<h2>Hall of Fame</h2>{used.flatMap(x=>x.d!.champs).map((c,i)=><p className="row" key={i}>{c}</p>)}{!used.some(x=>x.d!.champs.length)&&<p>Selesaikan satu musim untuk mengisi daftar ini.</p>}</>;
 if(step==='profile')return <>{back('home')}<h2>Profil manajer</h2><div className="panel flex gap-3 items-center"><Avatar name={name||'?'} team="manajer" size={80}/><input className="name-input" type="text" autoComplete="off" enterKeyHint="done" maxLength={20} placeholder="Ketik namamu" aria-label="Nama manajer" value={name} onChange={e=>setName(e.target.value)}/></div>
  <button type="button" className="text-sky-300 text-sm" onClick={()=>setKeys(!keys)}>{keys?'Tutup keyboard game':'Keyboard iPhone tidak muncul? Ketik di sini'}</button>
  {keys&&<div className="panel grid grid-cols-7 gap-1">{[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].map(k=><button type="button" key={k} className="bg-slate-800 rounded font-bold" onClick={()=>setName(n=>(n+(n&&!n.endsWith(' ')?k.toLowerCase():k)).slice(0,20))}>{k}</button>)}
   <button type="button" className="col-span-3 bg-slate-700 rounded" onClick={()=>setName(n=>n&&!n.endsWith(' ')&&n.length<20?n+' ':n)}>Spasi</button><button type="button" className="col-span-3 bg-slate-700 rounded" onClick={()=>setName(n=>n.slice(0,-1))}>Hapus</button></div>}
  {!name.trim()&&<p className="text-sm mt-1 text-amber-300">Isi nama dulu untuk memilih liga.</p>}
  <h2>Pilih kompetisi</h2>{LEAGUES.map(l=><button key={l.id} type="button" disabled={!name.trim()} className="row" onClick={()=>{setLeague(l.id);setTeams(makeTeams(l.id));setMe(-1);setStep('club')}}><b>{l.name}</b><span>{l.teams.length} klub</span></button>)}</>;
 return <>{back('profile')}<h2>Pilih klub</h2>{teams.map((t,i)=><div key={t.name}><button className={'row '+(me===i?'sel':'')} onClick={()=>setMe(i)}><Crest name={t.name}/><span className="flex-1">{t.name}</span><b className="num text-2xl">{Math.round(t.players.slice(0,5).reduce((n,p)=>n+ovr(p),0)/5)}</b></button>
  {me===i&&<div className="panel"><div className="flex justify-between mb-3">{t.players.slice(0,5).map(p=><div key={p.role} className="text-center"><Avatar name={p.name} team={t.name} size={52}/><small className="block">{p.role}</small></div>)}</div><button className="btn" onClick={()=>onStart(slot,league,i,teams,name.trim())}>Tanda tangani kontrak</button></div>}</div>)}</>}
