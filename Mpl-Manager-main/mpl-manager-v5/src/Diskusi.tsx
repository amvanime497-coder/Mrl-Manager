// Diskusi di menu Skuad: pemain bertanya, manajer menjawab.
import {useState} from 'react';
// [pertanyaan, jawaban yang dia mau, jawaban lain, jawaban lain, saran dia kalau tidak cocok]
const BANK=[
 ['Bang, strategi kita gimana? Saya penginnya main objektif dulu, jangan kebanyakan war.','Objektif dulu: Turtle, Lord, turret.','War terus dari menit awal.','Farming saja sampai menit 20.','Jangan sih bang, mending amankan objektif dulu.'],
 ['Draft berikutnya kita amankan tank tebal dulu, gimana? Saya capek tidak ada yang buka war.','Setuju, tank diambil lebih awal.','Semua ambil damage.','Tank dipilih paling akhir.','Tanpa tank yang buka war susah, bang. Ambil tank duluan saja.'],
 ['Kalau tertinggal gold, saya maunya bertahan dan bersihkan minion dulu. Abang setuju?','Setuju, bertahan sambil cari momen.','Paksa war supaya cepat balik.','Sudah, menyerah dan cepat selesaikan.','Maksa war pas tertinggal malah makin jauh. Bertahan dulu, bang.'],
 ['Jadwal latihan padat banget. Boleh besok sore libur biar segar?','Boleh, istirahat sore besok.','Tidak boleh, tambah jam latihan.','Latihan sampai pagi.','Kalau dipaksa malah tidak fokus, bang. Libur sebentar saja.'],
 ['Saya lagi kurang percaya diri. Boleh latihan hero andalan dulu minggu ini?','Boleh, matangkan hero andalanmu.','Harus belajar lima hero baru sekaligus.','Tidak usah latihan, main saja.','Saya butuh pegangan dulu, bang. Hero andalan lebih pas.'],
 ['Komunikasi pas war suka ramai. Gimana kalau satu orang saja yang kasih komando?','Setuju, satu shot caller.','Semua boleh teriak bersamaan.','Diam semua selama war.','Kalau semua bicara jadi bingung, bang. Satu komando saja.'],
 ['Fans lagi ramai komentar soal performa kita. Kita fokus latihan saja, ya?','Iya, jawab dengan performa.','Balas satu per satu di media sosial.','Sindir balik lewat live.','Jangan dibalas, bang. Nanti viral, mending fokus latihan.'],
 ['Saya ingin replay game terakhir ditonton bareng. Bisa, Bang?','Bisa, kita evaluasi bareng tanpa saling menyalahkan.','Tidak perlu, sudah lewat.','Cari siapa yang salah saja.','Biar tidak terulang, kita perlu lihat bareng, bang.'],
 ['Pemain cadangan juga ingin kesempatan. Boleh ikut scrim bergantian?','Boleh, rotasi di scrim.','Cadangan cukup menonton.','Starter diganti semua tiap laga.','Rotasi di scrim saja, bang. Biar semua siap.'],
 ['Sebelum laga besar saya suka tegang. Kita makan bareng dulu, gimana?','Ayo, biar tim makin kompak.','Tidak usah, masing-masing saja.','Ganti dengan latihan tambahan.','Kumpul santai bikin saya lebih tenang, bang.']];
export default function Diskusi({players,onAgree}:{players:string[];onAgree:(who:number)=>string}){
 const fresh=(prev=-1)=>{let i=Math.floor(Math.random()*BANK.length);if(i===prev)i=(i+1)%BANK.length;return {i,who:Math.floor(Math.random()*Math.min(5,players.length)),order:[1,2,3].sort(()=>Math.random()-.5)}};
 const [t,setT]=useState(()=>fresh()),[step,setStep]=useState<'tanya'|'saran'|'selesai'>('tanya'),[reply,setReply]=useState('');
 const q=BANK[t.i],who=players[t.who];
 const ok=(text:string)=>{setReply(`${who}: "${text}" ${onAgree(t.who)}`);setStep('selesai')};
 return <section className="panel my-3"><h2 className="!mt-0">Diskusi tim</h2><p><b>{who}:</b> "{q[0]}"</p>
  {step==='tanya'&&t.order.map(k=><button key={k} className="row" onClick={()=>{if(k===1)ok('Oke bang, sesuai yang saya mau!');else{setReply(`${who}: "${q[4]}"`);setStep('saran')}}}>{q[k]}</button>)}
  <p role="status" className="text-amber-300 my-2">{reply}</p>
  {step==='saran'&&<><button className="row" onClick={()=>ok('Sip, makasih sudah dengerin saya.')}>Oke, ikut saranmu.</button>
   <button className="row" onClick={()=>{setReply(`${who}: "Ya sudah bang, saya ikut keputusan abang."`);setStep('selesai')}}>Tetap keputusan saya.</button></>}
  {step==='selesai'&&<button className="btn" onClick={()=>{setT(fresh(t.i));setStep('tanya');setReply('')}}>Diskusi lagi</button>}</section>}
