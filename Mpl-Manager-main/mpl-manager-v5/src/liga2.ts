import {makePlayer,ROLES,Team} from './data';
import {rookie} from './manage';
export const LIGA2=[{id:'mdl',name:'MUL Indonesia S14'},{id:'lignas',name:'Liga Nusantara (Lignus) 2025'},{id:'mdlph',name:'MUL Philippines'},{id:'malmy',name:'MIL Malaysia (liga akademi)'}];
const TEAMS:Record<string,Record<string,string>>={
 mdl:{
  'ONIX Prima':'R1CKe,Frenz,xMegik,BANS,Vargi,Fanzo,Kezuki',
  'RRK Sena':'Gants,Zoneski,Raxlon,TuI,Deniell,Chun,Henzid',
  'EVOX Ikon':'Floppy,Raina,DreanW,Xzar,Alave,Deniell',
  'Alter Eco X':'Redho,Gabi,Jobred,Gertzy,Elvin,Fewndir',
  'Bigatron Academy':'Glaen,Senero,Ebeway,Degimon Dg,Vens,Ande,Aleandso',
  'Dewa Unite Hexa':'Gwenski,Vlusi,Raitsu,Rasless,Sheny,Devill',
  'Geek Fun ID Jr':'Brean,Leonell,Zile,Shaif,Yenboi,Franzi',
  'NAVA Junior':'DEVIEN,Rahn,Pens,Kal,Kezimen',
  'Team Likuid Academy ID':'Veldira,wushipol,Yegaq,Kreos,Wedi,Fersa',
  'Ixan TRB':'Iqu,Hens Asvian,Jankminair,Zwhewhi,Uzevet',
  'Kagendro':'Gezhao,Nenjit,Gengrym,MengFey,Buskidsy',
  'Shadaw Esports':'Yomi,Seel,Shuleh,Nurae,NEL',
  'Cosmo Frogs':'Aduis,Lavkhun,Lemello,Meuw,Dreanlex7',
  'VR Team':'Zexi,Peeree,Nekolenikole,Ineyah,FerhanZ',
  'Vesaka Esports':'Heray,Suraq,Dets,Locy,Nalson',
  'ONIX Pertiwi':'Nevelira,Motz,Shane,Y1PE,Irvae'},
 lignas:{
  'EVOX Holly':'Seykot,Raina,Tumpo,Artziski,Ragy',
  'Dewa Unite Osyris':'Gwenski,Vlusi,Spanser,Rasless,Itushi Kaisu',
  'VR Esports':'Koroki,Jost Ger,Triacky,merceI,Sheko'},
 mdlph:{
  'Team Likuid Academy PH':'Kream,Laiks,Sterboi,Aezo,Dako',
  'Minerba Esports':'SOLTHON,SDes,Meuu,Peyan,Rans',
  'Aurona Hunters':'VLED,DANJIRU,Escepo,Atem,Zam',
  'Falkon Akademi PH':'Rwes,Draam Gud,Yona Drey,Selem,Weked'},
 malmy:{
  'SRT Akademi':'Gujez,Zeidan,Malq,A le Venz,Dedi',
  'Vamoz Viper':'Wek Nat,Potski,Keyara,Apentji,Sembel',
  'TODAC':'Gengster,Aresya,Smorfi,Cen,Zaski'}};
export const makeLiga2=(id:string):Team[]=>Object.entries(TEAMS[id]).map(([name,list])=>{
 const players=list.split(',').map((n,i)=>makePlayer(n,ROLES[i%5],70+Math.floor(Math.random()*7)));
 ROLES.slice(players.length).forEach(role=>players.push(rookie(role)));
 return {name,players}});
