import {fixtures,simulate,standings,weeks,Game} from './engine';
import {record,top,Stats} from './world';
import {Team} from './data';
const rounds=(n:number)=>n<6?['Semifinal','Grand final']:['Play-in','Semifinal atas','Bawah 1','Final atas','Final bawah','Grand final'];
export const total=(n:number)=>weeks(n)+rounds(n).length;
export function sim(teams:Team[],upto:number,seed:number){const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,games:Game[]=[];let stats:Stats={};
 for(let w=0;w<upto;w++)for(const [a,b] of fixtures(w,games,teams.length)){const r=simulate(teams[a],teams[b],[],[1,1],rnd);stats=record(stats,[teams[a],teams[b]],r.pts!,r.mvp);games.push({week:w,a,b,winner:r.winner?b:a,score:r.winner?[0,2]:[2,0]})}
 return {games,stats}}
export default function Board({teams,games,stats,hideBest}:{teams:Team[];games:Game[];stats:Stats;hideBest?:boolean}){const W=weeks(teams.length),best=top(stats);
 const stageList=rounds(teams.length),big=teams.length>=6;
 const seed=standings(teams.length,games).map(t=>t.id),done=games.some(g=>g.week>=W-1),nm=(i:number)=>done?teams[seed[i]]?.name??'?':`Peringkat ${i+1}`;
 const wait=big?[[[nm(2),nm(5)],[nm(3),nm(4)]],[[nm(0),'Pemenang M2'],[nm(1),'Pemenang M1']],[['Kalah M3','Kalah M4']],[['Pemenang M3','Pemenang M4']],[['Kalah M6','Pemenang M5']],[['Pemenang M6','Pemenang M7']]]:[[[nm(0),nm(3)],[nm(1),nm(2)]],[['Pemenang M1','Pemenang M2']]];
 const final=games.find(g=>g.week===W+stageList.length-1),champion=final&&teams[final.winner]?.name;
 const match=(k:number,i:number)=>{const g=games.filter(x=>x.week===W+k)[i],ready=games.some(x=>x.week===W+k-1)&&games.some(x=>x.week>=W),fx=!g&&ready?fixtures(W+k,games,teams.length)[i]:undefined,ids=g?[g.a,g.b]:fx;
  const no=wait.slice(0,k).reduce((n,r)=>n+r.length,0)+i+1;
  return <div key={k+'-'+i} className="text-xs"><div className="opacity-60">M{no}: {stageList[k]}</div>{[0,1].map(t=><div key={t} className={'flex justify-between gap-1 px-1 py-1 mb-px rounded '+(t?'bg-red-900':'bg-blue-900')}><span className={'truncate '+(g&&ids&&g.winner===ids[t]?'font-bold text-amber-300':'')}>{ids?teams[ids[t]]?.name:wait[k][i][t]}</span><b>{g?g.score[t]:0}</b></div>)}</div>};
 return <div className="my-2">
  <section className="panel !p-2"><h2 className="!mt-0 !mb-1 !text-xl">Bracket playoff</h2>
   <div className="overflow-x-auto"><div className={'grid gap-2 '+(big?'min-w-[620px] grid-cols-4':'grid-cols-2')}>
    {(big?[[[0,0],[0,1]],[[1,0],[1,1],[2,0]],[[3,0],[4,0]],[[5,0]]]:[[[0,0],[0,1]],[[1,0]]]).map((col,c)=><div key={c} className="flex flex-col justify-around gap-2">
     {c===(big?3:1)&&<div className="text-center"><div className="text-6xl" role="img" aria-label="Piala">🏆</div><b className="text-amber-300 text-xs">{champion??'Juara ?'}</b></div>}
     {col.map(([k,i])=>match(k,i))}</div>)}
   </div></div></section>
  {!hideBest&&<details className="panel !p-2 mt-2"><summary className="font-bold">Pemain terbaik</summary>{best.length?best.map((p,i)=><div key={p.name+p.team} className="flex gap-2 py-0.5 text-xs"><span className="flex-1 min-w-0 truncate">{i+1}. <b>{p.name}</b> <span className="opacity-60">{p.team}</span></span><span className="flex-none">{p.pts} poin, {p.mvp} MVP</span></div>):<p className="text-xs">Muncul setelah pertandingan pertama.</p>}</details>}
 </div>}
