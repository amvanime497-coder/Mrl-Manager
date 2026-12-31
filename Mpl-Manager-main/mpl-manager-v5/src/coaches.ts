// Nama pelatih samaran; gaji dan kekuatan hanya angka game.
export type Coach={name:string;region:string;cost:number;boost:number};
const mk=(region:string,list:[string,number][]):Coach[]=>list.map(([name,cost])=>({name,region,cost,boost:cost/2}));
export const COACHES:Coach[]=[{name:'Asisten internal',region:'',cost:0,boost:0},
 ...mk('ID',[['CV',8],['K Dat',8],['Ady',6],['Aldi',6],['YnaT',5],['Zepher',5],['Rite',4],['Honjow',4],['Erpan',3]]),
 ...mk('PH',[['Eon',8],['Ducky',8],['Master of Basics',7],['Fiu',6],['Wira K',5],['Lirik',4],['E2MAKS',4],['Bitoi',3]]),
 ...mk('MY',[['Arkadia',6],['SaintDeLuka',4],['Sasha',4],['Kenzi',3],['Waldo',3],['SoraPayong',2]])];
