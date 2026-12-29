document.addEventListener("DOMContentLoaded", function () {

    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    if (sidebar && sidebarToggle && sidebarOverlay) {
        sidebarToggle.addEventListener("click", function () {
            sidebar.classList.toggle("active");
            document.body.classList.toggle("menu-open");
        });
        sidebarOverlay.addEventListener("click", function () {
            sidebar.classList.remove("active");
            document.body.classList.remove("menu-open");
        });
    }

    const params = new URLSearchParams(window.location.search);
    const encoded = params.get("game");

    function decodeData() {
        if (!encoded) return null;
        try {
            const json = decodeURIComponent(escape(atob(encoded)));
            return JSON.parse(json);
        } catch (e) {
            return null;
        }
    }

    const dataGame = decodeData();
    const judulEl = document.getElementById("judulGamePlay");
    const infoEl = document.getElementById("infoGamePlay");

    if (!dataGame) {
        if (judulEl) judulEl.textContent = "Game tidak ditemukan";
        if (infoEl) infoEl.textContent = "Link rusak atau tidak lengkap.";
        return;
    }

    if (judulEl) judulEl.textContent = dataGame.judul || "Game";
    if (infoEl) infoEl.textContent = (dataGame.deskripsi || "") + " • oleh " + (dataGame.namaPembuat || "Anonim");

    // LEADERBOARD
    function kunciLB() {
        return "lb_" + encodeURIComponent((dataGame.judul || "game")).slice(0, 40);
    }

    function simpanSkorLB(nama, skor) {
        if (!dataGame.leaderboard) return;
        let data = [];
        try { data = JSON.parse(localStorage.getItem(kunciLB())) || []; } catch (e) {}
        data.push({ nama, skor });
        data.sort(function (a, b) { return b.skor - a.skor; });
        data = data.slice(0, 100);
        localStorage.setItem(kunciLB(), JSON.stringify(data));
    }

    function tampilkanLB(elId) {
        if (!dataGame.leaderboard) return;
        const el = document.getElementById(elId);
        if (!el) return;
        let data = [];
        try { data = JSON.parse(localStorage.getItem(kunciLB())) || []; } catch (e) {}
        el.innerHTML = "";
        if (data.length === 0) {
            const li = document.createElement("li");
            li.textContent = "Belum ada skor";
            el.appendChild(li);
            return;
        }
        data.forEach(function (item) {
            const li = document.createElement("li");
            li.textContent = item.nama + " — " + item.skor + " poin";
            el.appendChild(li);
        });
    }

    if (dataGame.jenis === "quizsolo") jalankanQuizSolo();
    else if (dataGame.jenis === "multiplayer") jalankanMultiplayer();
    else if (judulEl) judulEl.textContent = "Jenis game tidak dikenali";

    // ================= QUIZ SOLO =================
    function jalankanQuizSolo() {
        const areaMulai = document.getElementById("areaMulai");
        const namaInput = document.getElementById("namaPemain1");
        const mulaiBtn = document.getElementById("mulaiGameBtn");
        const infoMode = document.getElementById("infoMode");

        if (!areaMulai || !mulaiBtn) return;
        areaMulai.style.display = "block";
        if (infoMode) infoMode.textContent = "Mode: Quiz Solo";

        mulaiBtn.addEventListener("click", function () {
            const nama = (namaInput && namaInput.value || "").trim() || "Pemain";
            areaMulai.style.display = "none";
            const areaKuis = document.getElementById("areaKuis");
            if (areaKuis) areaKuis.style.display = "block";
            const namaKuis = document.getElementById("namaKuis");
            if (namaKuis) namaKuis.textContent = nama;
            mulaiKuisSolo(nama);
        });

        let index = 0;
        let skor = 0;
        let sudahJawab = false;

        function mulaiKuisSolo(nama) {
            const soalList = dataGame.soal || [];
            if (soalList.length === 0) return;
            const soal = soalList[index];

            const pertanyaanEl = document.getElementById("pertanyaanKuis");
            const nomorEl = document.getElementById("nomorKuis");
            const skorEl = document.getElementById("skorKuis");
            const area = document.getElementById("areaOpsiKuis");
            const umpan = document.getElementById("umpanKuis");
            const lanjut = document.getElementById("lanjutKuis");

            if (pertanyaanEl) pertanyaanEl.textContent = soal.pertanyaan;
            if (nomorEl) nomorEl.textContent = (index + 1) + " / " + soalList.length;
            if (skorEl) skorEl.textContent = skor;
            if (area) area.innerHTML = "";
            if (umpan) { umpan.textContent = ""; umpan.className = "umpan-balik"; }
            if (lanjut) lanjut.style.display = "none";
            sudahJawab = false;

            soal.opsi.forEach(function (opsi, i) {
                const btn = document.createElement("button");
                btn.className = "opsi";
                btn.textContent = opsi;
                btn.addEventListener("click", function () {
                    if (sudahJawab) return;
                    sudahJawab = true;

                    if (i === soal.jawaban) {
                        skor += 10;
                        if (umpan) { umpan.textContent = "🎉 Benar!"; umpan.className = "umpan-balik benar"; }
                    } else {
                        if (umpan) { umpan.textContent = "😢 Salah."; umpan.className = "umpan-balik salah"; }
                        if (area) {
                            const benarBtn = area.querySelectorAll(".opsi")[soal.jawaban];
                            if (benarBtn) benarBtn.classList.add("benar");
                        }
                        btn.classList.add("salah");
                    }

                    if (skorEl) skorEl.textContent = skor;

                    if (index < soalList.length - 1) {
                        if (lanjut) lanjut.style.display = "inline-block";
                    } else {
                        simpanSkorLB(nama, skor);
                        selesaiGame([{ nama: nama, skor: skor }]);
                    }
                });
                if (area) area.appendChild(btn);
            });
        }

        const lanjutBtn = document.getElementById("lanjutKuis");
        if (lanjutBtn) {
            lanjutBtn.addEventListener("click", function () {
                const soalList = dataGame.soal || [];
                if (index < soalList.length - 1) {
                    index++;
                    const nama = document.getElementById("namaKuis") ? document.getElementById("namaKuis").textContent : "Pemain";
                    mulaiKuisSolo(nama);
                }
            });
        }
    }

    // ================= MULTIPLAYER =================
    function jalankanMultiplayer() {
        const areaMulai = document.getElementById("areaMulai");
        const mulaiBtn = document.getElementById("mulaiGameBtn");
        const infoMode = document.getElementById("infoMode");
        const containerNama = document.getElementById("containerNamaLain");

        if (!areaMulai || !mulaiBtn) return;
        const jumlah = dataGame.jumlahPemain || 4;

        areaMulai.style.display = "block";
        if (infoMode) infoMode.textContent = "Mode: Adu Cepat Tebak (" + jumlah + " pemain)";

        const inputNama = [document.getElementById("namaPemain1")];
        if (containerNama) {
            containerNama.innerHTML = "";
            for (let i = 2; i <= jumlah; i++) {
                const inp = document.createElement("input");
                inp.type = "text";
                inp.className = "input-nama";
                inp.placeholder = "Nama Pemain " + i;
                containerNama.appendChild(inp);
                inputNama.push(inp);
            }
        }

        mulaiBtn.addEventListener("click", function () {
            const names = [];
            for (let i = 0; i < jumlah; i++) {
                const val = inputNama[i] ? (inputNama[i].value || "").trim() : "";
                names.push(val || ("Pemain " + (i + 1)));
            }
            areaMulai.style.display = "none";
            const areaMulti = document.getElementById("areaMulti");
            if (areaMulti) areaMulti.style.display = "block";
            mulaiAduCepat(names);
        });

        let pemain, skorPemain, indexRonde, timer, waktuTersisa, sudahDijawab;

        function mulaiAduCepat(names) {
            pemain = names;
            skorPemain = new Array(pemain.length).fill(0);
            indexRonde = 0;
            muatRonde();
        }

        function muatRonde() {
            const rondeList = dataGame.ronde || [];
            if (rondeList.length === 0) return;
            const ronde = rondeList[indexRonde];

            const rondeEl = document.getElementById("rondeMulti");
            const waktuEl = document.getElementById("waktuMulti");
            const petunjukEl = document.getElementById("petunjukMulti");
            const umpanEl = document.getElementById("umpanMulti");
            const skorEl = document.getElementById("skorMulti");
            const lanjut = document.getElementById("lanjutMulti");
            const areaTombol = document.getElementById("tombolPemainMulti");

            if (rondeEl) rondeEl.textContent = (indexRonde + 1) + " / " + rondeList.length;
            if (petunjukEl) petunjukEl.textContent = ronde.petunjuk;
            if (umpanEl) { umpanEl.textContent = ""; umpanEl.className = "umpan-balik"; }
            if (skorEl) skorEl.textContent = skorPemain.join(" - ");
            if (lanjut) lanjut.style.display = "none";
            if (areaTombol) areaTombol.innerHTML = "";

            sudahDijawab = false;

            pemain.forEach(function (nama, i) {
                const btn = document.createElement("button");
                btn.className = "kartu";
                btn.textContent = nama;
                btn.addEventListener("click", function () {
                    if (sudahDijawab) return;
                    sudahDijawab = true;
                    clearInterval(timer);

                    const jawabanUser = prompt("Jawabanmu untuk " + ronde.petunjuk + "?");

                    if (jawabanUser && jawabanUser.trim().toLowerCase() === ronde.jawabanBenar.toLowerCase()) {
                        skorPemain[i] += 10;
                        if (umpanEl) { umpanEl.textContent = nama + " BENAR! +10"; umpanEl.className = "umpan-balik benar"; }
                    } else {
                        if (umpanEl) { umpanEl.textContent = nama + " SALAH! Jawaban: " + ronde.jawabanBenar; umpanEl.className = "umpan-balik salah"; }
                    }

                    if (skorEl) skorEl.textContent = skorPemain.join(" - ");

                    if (indexRonde < rondeList.length - 1) {
                        if (lanjut) lanjut.style.display = "inline-block";
                    } else {
                        selesaiAduCepat();
                    }
                });
                if (areaTombol) areaTombol.appendChild(btn);
            });

            waktuTersisa = dataGame.waktuPerSoal || 10;
            if (waktuEl) waktuEl.textContent = waktuTersisa;

            clearInterval(timer);
            timer = setInterval(function () {
                waktuTersisa--;
                if (waktuEl) waktuEl.textContent = waktuTersisa;
                if (waktuTersisa <= 0) {
                    clearInterval(timer);
                    if (!sudahDijawab) {
                        sudahDijawab = true;
                        if (umpanEl) { umpanEl.textContent = "Waktu habis! Jawaban: " + ronde.jawabanBenar; umpanEl.className = "umpan-balik salah"; }
                        if (indexRonde < rondeList.length - 1) {
                            if (lanjut) lanjut.style.display = "inline-block";
                        } else {
                            selesaiAduCepat();
                        }
                    }
                }
            }, 1000);
        }

        const lanjutMulti = document.getElementById("lanjutMulti");
        if (lanjutMulti) {
            lanjutMulti.addEventListener("click", function () {
                const rondeList = dataGame.ronde || [];
                if (indexRonde < rondeList.length - 1) {
                    indexRonde++;
                    muatRonde();
                }
            });
        }

        function selesaiAduCepat() {
            clearInterval(timer);
            const hasil = pemain.map(function (nama, i) {
                return { nama: nama, skor: skorPemain[i] };
            }).sort(function (a, b) { return b.skor - a.skor; });

            hasil.forEach(function (h) {
                if (dataGame.leaderboard) simpanSkorLB(h.nama, h.skor);
            });

            const areaMulti = document.getElementById("areaMulti");
            if (areaMulti) areaMulti.style.display = "none";
            selesaiGame(hasil, true);
        }
    }

    // ================= SELESAI =================
    function selesaiGame(hasil, multi) {
        ["areaKuis", "areaMulti"].forEach(function (id) {
            const el = document.getElementById(id);
            if (el) el.style.display = "none";
        });

        const areaSelesai = document.getElementById("areaSelesai");
        if (areaSelesai) areaSelesai.style.display = "block";

        const el = document.getElementById("hasilAkhir");
        if (el) {
            el.innerHTML = "";
            if (multi && hasil.length > 0) {
                const h1 = document.createElement("h3");
                h1.textContent = "🏆 Juara 1: " + hasil[0].nama + " (" + hasil[0].skor + " poin)";
                el.appendChild(h1);
            }
            hasil.forEach(function (h, i) {
                const p = document.createElement("p");
                p.textContent = (i + 1) + ". " + h.nama + " — " + h.skor + " poin";
                el.appendChild(p);
            });
        }

        const lb = document.getElementById("leaderboardPlay");
        if (lb) {
            if (dataGame.leaderboard) {
                lb.style.display = "block";
                tampilkanLB("lbPlay");
            } else {
                lb.style.display = "none";
            }
        }

        const ulang = document.getElementById("ulangSemua");
        if (ulang) {
            ulang.onclick = function () {
                window.location.reload();
            };
        }
    }
});

// SWIPE SLIDE UNTUK HP
let sentuhAwalX = 0;
let sentuhAkhirX = 0;
const sliderEl = document.querySelector(".hero-slider");

if (sliderEl) {
    sliderEl.addEventListener("touchstart", function (e) {
        sentuhAwalX = e.touches[0].clientX;
    }, { passive: true });

    sliderEl.addEventListener("touchend", function (e) {
        sentuhAkhirX = e.changedTouches[0].clientX;
        const selisih = sentuhAwalX - sentuhAkhirX;

        if (Math.abs(selisih) > 50) {
            if (selisih > 0) {
                showSlide(currentSlide + 1); // geser ke kiri → slide berikutnya
            } else {
                showSlide(currentSlide - 1); // geser ke kanan → slide sebelumnya
            }
        }
    }, { passive: true });
}