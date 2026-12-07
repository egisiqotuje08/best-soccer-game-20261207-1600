# ANALISIS — best-soccer-game-20261207-1600

Target: RANK 1. Hadiah juara 1 $20, total $100, paid 50 (1:$20 2:$11 3:$7 4:$5 5:$3 6-14:$2 15-50:$1). Deadline 8 Des 2026 23:00 WIB. Field 9.203 submissions. Papan blind; ronde 05:00, 11:00, 17:00, 23:00 WIB.

## Brief juri lengkap (dari kit competition.yaml, kata persis — panduan utama)

"You are the judge of make.fun's best soccer game bounty... Each entry is a soccer game that runs in a desktop web browser from its own files, played with keyboard and mouse. You see each entry in two parts: first, one sheet of the screenshots its maker took of the game, the first large on top and the others small beneath it; then an outline of its source, each file's path and size with its first declarations, not the whole code... Pick the better game.
Rank by these criteria, the most important first.
1. A complete soccer game, shown in screenshots of the game itself: a pitch, two goals, two teams, a ball, a scoreboard and a clock, with a match that can end. An entry that is not a playable game loses to one that is.
2. Fun and depth: passing, pressing, shooting and stamina that reward shaping a move rather than chasing the ball.
3. Feel and polish: a pass that travels, a shot that rises, and a crowd that reacts to the ball crossing the line.
4. Look and originality: a pitch with marked areas, readable kits, a ball that reads at speed, and a scoreboard. An entry copying an existing commercial game's names, characters, art, music or levels loses to an original one.
5. Structure: the outline shows the game's own source split into files with one clear job each, named for what they do.
The first criterion on which the two entries differ decides, unless a later one differs by much more."

Model juri: z-ai/glm-5.3-flash (OpenRouter, reasoning high). Mekanisme: pairwise 2 arah, margin 1-5, Bradley-Terry win rate; dev vs 4 house games + 3 rungs; final top-200, 3 Swiss + playoff top-40. Tie-break: rate sama → playoff wins → submit lebih awal. Force_Last: submit terakhir yang dihitung.

## 5W1H

- What: game soccer 2D lengkap, offline static, keyboard+mouse, match bisa berakhir (kickoff → gol → half-time → full-time).
- Who: juri AI glm-5.3-flash yang hanya melihat 1 lembar screenshot (cover besar di atas, 3 kecil di bawah) + outline source (path, ukuran, deklarasi pertama tiap file). Juri tidak memainkan game.
- When: submit secepatnya agar masuk ronde 11:00 WIB; final di deadline 23:00 WIB.
- Where: game/ static files, index.html membuka di desktop Chrome tanpa network request.
- Why: kriteria 1 adalah gerbang — screenshot harus membuktikan game soccer lengkap dalam sekali pandang yang diperkecil; kriteria 2-3 membedakan sesama game lengkap; kriteria 5 dibaca dari nama file/fungsi di outline.
- How: 7v7 real-time top-down horizontal; passing terarah mouse (through-pass, one-touch), pressing AI + trigger press pemain, shooting charge power/aim dengan bola naik (z-height + bayangan), stamina per pemain memengaruhi sprint/press, crowd bereaksi gol, WebAudio synth, mode kickoff/gol/half-time/full-time/restart, 3 kesulitan AI, pause.

## Win strategy

1. Kriteria 1 dimenangkan di cover: pitch penuh horizontal, dua gawang terlihat, dua tim berkit kontras tersebar dalam bentuk serangan, bola besar terbaca, scoreboard+clock besar di atas. Tiga screenshot kecil membuktikan: shot naik ke gawang (kriteria 3), gol + crowd + confetti (kriteria 3), full-time + statistik (match bisa berakhir).
2. Kriteria 2 ditulis ke outline DAN screenshot: nama fungsi passBall/throughPass/pressBallCarrier/drainStamina muncul di deklarasi pertama; screenshot serangan menunjukkan garis lane pass + bar stamina + power bar shot.
3. Kriteria 3: pass ber-travel dengan trail, shot rising dengan bayangan menyusut + skala membesar, banner GOAL + confetti + crowd melompat, net bergetar.
4. Kriteria 4: pitch bergaris mowing + area bertanda lengkap (garis tengah, lingkaran, kotak penalti, titik penalti, busur sudut), kit merah-amber vs teal-putih dengan nomor, bola putih berpola hitam besar dengan outline, nama original: Ember Athletic vs Tidal Rovers di Lantern Yard.
5. Kriteria 5: 11 file source satu tugas tiap file, nama deklaratif (pitch.js, players.js, ball-physics.js, ai-pressing.js, stamina.js, crowd.js, scoreboard.js, match-clock.js, input.js, audio.js, shots.js) + main.js orkestrasi; deklarasi pertama tiap file adalah fungsi ekspor bernama jelas.

## Inovasi

- "Shape the move": tahan tombol pass menampilkan lane preview ke penerima + ruang kosong; through-pass ke ruang, bukan ke kaki — menghargai membentuk serangan, bukan mengejar bola (frasa kriteria 2 persis).
- Focus time: tahan Shift saat menguasai bola memperlambat dunia 0,35x sambil menguras stamina pembawa bola — keputusan mikro kapan membakar stamina (pinjaman Time-Bend, dipoles agar screenshot tetap aksi live).
- Momentum serangan: rangkaian pass sukses menaikkan meter momentum yang memperkuat shot berikutnya; pressing lawan memutusnya.
- Crowd meter: kerumunan bereaksi proporsional (serangan berbahaya menaikkan noise, gol memicu confetti + lompatan massal).

## Ideasi 8 kandidat (model penulis ideasi: NVIDIA nvidia/nemotron-3-ultra-550b-a55b)

Jalur model tercatat jujur: Multos openai-gpt6-astra gagal (502 lalu 429 hard-stop provider), agy lokal kuota habis (429), mmg MiniMax-M3.1-Flash via 9Router tidak tersedia di VM ini (forward :20127 mati sesudah restart layanan). Ideasi dijalankan model front-tier yang terverifikasi hidup: NVIDIA nemotron-3-ultra-550b-a55b (2 panggilan: 8 konsep + penyelesaian konsep 8/top-3). Kode game ditulis sesi builder ini via write/edit.

Skor per kriteria juri (1-5), urutan C1 C2 C3 C4 C5:

1. HEX PITCH TACTICS — hex grid, fase plan/execute bergantian. Skor 5/4/3/4/5 = 21. Kuat struktur+taktik, lemah feel (pass terasa terputus fase).
2. SIDE-ON SLINGSHOT — side-on physics ragdoll, aim parabola mouse. Skor 5/4/5/3/4 = 21. Feel terbaik, look pitch side-on lemah di kriteria 4 (area bertanda sulit terbaca).
3. ONE-TOUCH RHYTHM — klik ikon ritme BPM. Skor 4/5/4/5/4 = 22. Original, tapi risiko kriteria 1: clock = beat counter, screenshot bisa terbaca bukan soccer klasik.
4. ROGUE SEASON — run musim + perk draft + momentum combo pass. Skor 5/4/3/4/3 = 19. Momentum combo kuat untuk kriteria 2, meta-season mengencerkan screenshot match.
5. NEON ARCADE FLUX — twin-stick wrap pitch, power-up, railgun. Skor 5/4/5/5/4 = 23. Polish+look tinggi, tapi railgun/wrap menjauh dari soccer lengkap kriteria 1-2 (pressing jadi shockwave).
6. TACTICAL PAUSE MANAGER — real-time + tactical pause antri order 11v11. Skor 5/5/3/3/4 = 20. Kedalaman kriteria 2 tertinggi, tetapi screenshot pause membeku berisiko kalah kriteria 1/3 melawan game aksi live.
7. MINIMAL GEO — geometri abstrak, tanpa UI saat main. Skor 3/3/2/5/5 = 18. Gugur kriteria 1-3 (tanpa scoreboard/clock saat main, tanpa pass travel).
8. TIME-BEND SOCCER — slow-mo pembawa bola menguras stamina, 7v7. Skor 4/4/4/4/3 = 19. Seimbang; slow-mo adalah keputusan stamina yang terbaca di screenshot.

Top 3: (1) Tactical Pause Manager — kedalaman membentuk serangan; (2) Time-Bend Soccer — stamina sebagai keputusan mikro + feel; (3) Neon Arcade Flux — polish/look, dengan catatan mekanik arcade-nya harus ditarik kembali ke soccer sejati.

## Pemenang (dipoles dari top 3)

**LANTERN YARD — Shape-the-Move Soccer.** Real-time 7v7 top-down horizontal: Ember Athletic (merah-amber) vs Tidal Rovers (teal-putih) di stadion Lantern Yard. Mengambil kedalaman Tactical Pause tanpa membekukan screenshot (lane preview pass + through-pass ke ruang), focus-time Time-Bend (Shift = dunia 0,35x, stamina terkuras), momentum combo Rogue Season versi ringan, dan polish Neon (trail bola, confetti, screen-shake halus) dalam bahasa visual soccer klasik yang terbaca juri: pitch bertanda lengkap, kit bernomor, scoreboard besar.

Skor target pemenang: C1 5 (cover membuktikan semua elemen + full-time), C2 5 (pass/through/one-touch, press trigger + AI press, shot charge/aim, stamina per pemain, momentum), C3 5 (pass travel+trail, shot rising+bayangan, crowd+confetti+net), C4 5 (pitch bertanda, kit kontras bernomor, bola besar beroutline, nama original), C5 5 (11 file satu tugas, deklarasi pertama bernama jelas).

Kontrol: WASD/panah gerak, Shift sprint/focus, J atau klik kiri pass ke arah mouse, K through-pass, tahan L/klik kanan charge shot lalu lepas, Space press/tackle saat bertahan, Q ganti pemain, P pause, R restart, 1/2/3 kesulitan. Mouse: reticle aim selalu terlihat; pass/shot menuju reticle.

Match: 2 babak, clock 0:00-45:00 per babak (kecepatan dapat dipilih 60/90/120 detik nyata per babak), kickoff sesudah gol, half-time tukar sisi, full-time + statistik (shots, on target, possession, pass sukses), restart. Kesulitan AI: Amateur/Pro/Legend (kecepatan press, akurasi pass, reaksi GK).
