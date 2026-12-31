# MPL Manager Simulator

Proyek simulasi manajemen tim Mobile Legends berbasis React, TypeScript, Vite, dan Phaser.

## Menjalankan project

1. Pastikan Node.js 20 atau lebih baru sudah terpasang.
2. Buka terminal di folder project.
3. Jalankan `npm install`.
4. Jalankan `npm run dev` lalu buka alamat lokal yang ditampilkan Vite.
5. Untuk build produksi jalankan `npm run build`.

## Perubahan versi ini

- Data roster MPL Indonesia Season 18: sembilan tim dan nama pemain utama/cadangan berdasarkan publikasi roster 20 Agustus 2026. Nilai atribut/OVR merupakan estimasi untuk kebutuhan simulasi, bukan statistik resmi.
- Keseimbangan pertandingan diperbaiki dengan rating skuad, kondisi, moral, draft, dan peluang hasil yang tidak terlalu berat sebelah.
- Format pertandingan Best of 3. Draft pertama dipilih manajer; game berikutnya menggunakan draft otomatis baru.
- Map dipilih acak sebelum draft dan tidak mengulang map yang baru dipakai: Sanctum Island, The Western Expanse, atau Imperial Sanctuary.
- Lord bergerak di lane yang sama dengan objektif yang diamankan dan menyerang turret satu per satu, bukan langsung teleport ke base atau berpindah ke mid.
- Avatar wajah ilustratif ditampilkan untuk pemain. Untuk memasang foto resmi, letakkan file PNG berizin di `public/faces/` dengan nama file slug pemain (contoh `kairi.png`). Logo tim bisa ditambahkan di `public/logos/` dengan pola nama slug tim.

## Deploy

Untuk Vercel gunakan preset Vite, build command `npm run build`, dan output directory `dist`. Setelah deploy, URL dapat dimasukkan ke PWABuilder.


## Update gameplay dan aset
- Roster MPL ID Season 18 diperbarui mengikuti daftar roster publik MPL ID/kompilasi roster musim 18. OVR pemain adalah nilai simulasi buatan untuk balancing, bukan rating resmi.
- Logo tim dan avatar wajah dalam `public/logos/` serta `public/faces/` adalah ilustrasi SVG buatan untuk mockup kampus; bukan logo/foto resmi pemain. Untuk penggunaan publik, ganti dengan aset resmi yang telah mendapat izin.
- Jungle: event jungling, buff/crab camp, dan pergerakan Jungler ditambahkan ke simulasi.
- Lord: menyerang outer turret terlebih dahulu, lalu inner turret, kemudian base turret di lane yang sama. Tim lawan dapat melakukan contest/defense dan menghentikan Lord.
- Hasil seri ditampilkan sebagai VICTORY atau DEFEATED.

Referensi roster: https://id-mpl.com/s18/id dan https://liquipedia.net/mobilelegends/MPL/Indonesia/Season_18
