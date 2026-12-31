import {LEAGUES} from './data';
// 100 sponsor fiktif: 10 merek x 10 bidang.
const A=['Nusa','Garuda','Orbit','Kirana','Samudra','Volt','Meteor','Lentera','Cakrawala','Rajawali'];
const B=['Mobile','Bank','Kopi','Energy','Gaming Gear','Telecom','Pay','Air','Motor','Snack'];
export const SPONSOR_NAMES=A.flatMap(a=>B.map(b=>`${a} ${b}`));
const TIERS=[{rep:0,invest:100,weekly:40,win:10},{rep:55,invest:300,weekly:80,win:30},{rep:70,invest:700,weekly:140,win:60}];
const NONE={name:'Belum ada sponsor',rep:0,invest:0,weekly:0,win:0};
// Tiap tim dapat tiga sponsor sendiri. Sebagian nama dipakai lebih dari satu tim.
// round berganti tiap 3 pekan: nama dan nilai tawaran ikut berubah.
export function sponsorsOf(team:string,round=0){const f=[1,1.15,.9,1.25][round%4],n=(x:number)=>Math.round(x*f);const all=LEAGUES.flatMap(l=>l.teams),i=Math.max(0,all.indexOf(team));
 return [NONE,...TIERS.map((t,k)=>({...t,invest:n(t.invest),weekly:n(t.weekly),win:n(t.win),name:SPONSOR_NAMES[((i*3+k+round*7)*37)%100]}))]}
