import {LIGA2,makeLiga2} from './liga2';
import {LEAGUES,makeTeams,Team} from './data';
import {simulate} from './engine';
import {upgrade} from './manage';
export type Stat={name:string;team:string;pts:number;mvp:number;age:number};
export type Stats=Record<string,Stat>;
export function record(stats:Stats,teams:Team[],pts:Record<string,number>,mvp:string){const next={...stats};
 teams.forEach(t=>t.players.forEach(p=>{if(pts[p.name]===undefined&&p.name!==mvp)return;const k=p.name+'|'+t.name,o=next[k]??{name:p.name,team:t.name,pts:0,mvp:0,age:p.age};
  next[k]={...o,pts:o.pts+(pts[p.name]??0),mvp:o.mvp+(p.name===mvp?1:0)}}));return next}
export const top=(s:Stats={},rookieOnly=false)=>Object.values(s).filter(x=>!rookieOnly||x.age<=19).sort((a,b)=>b.pts+b.mvp*5-a.pts-a.mvp*5).slice(0,10);
// Satu putaran per Liga 2 untuk daftar bintang di bursa transfer.
export function makeWorld(league:string){const world:Record<string,Team[]>={},l2:Record<string,Stats>={};
 LIGA2.forEach(l=>{const teams:Team[]=upgrade({teams:makeLiga2(l.id),market:[]} as any).teams;let stats:Stats={};teams.forEach((a,i)=>teams.slice(i+1).forEach(b=>{const r=simulate(a,b);stats=record(stats,[a,b],r.pts!,r.mvp)}));world[l.id]=teams;l2[l.id]=stats});
 LEAGUES.filter(l=>l.id!==league).forEach(l=>{world[l.id]=upgrade({teams:makeTeams(l.id),market:[],sponsor:0,facility:1} as any).teams});return {world,l2}}
