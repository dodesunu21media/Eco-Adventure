document.addEventListener("DOMContentLoaded", function () {

    // ===== SIDEBAR =====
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

    // ===== AUDIO =====
    let audioCtx = null;

    function initAudio() {
        if (!audioCtx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) audioCtx = new AudioCtx();
        }
        if (audioCtx && audioCtx.state === "suspended") {
            audioCtx.resume();
        }
    }

    function beep(freq, dur, type) {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type || "sine";
        osc.frequency.value = freq;
        gain.gain.value = 0.12;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
        osc.stop(audioCtx.currentTime + dur);
    }

    function suaraBenar() {
        initAudio();
        beep(660, 0.12, "sine");
        setTimeout(function () { beep(880, 0.15, "sine"); }, 110);
    }

    function suaraSalah() {
        initAudio();
        beep(220, 0.25, "sawtooth");
    }

    function suaraTangkap() {
        initAudio();
        beep(520, 0.08, "triangle");
    }

    function suaraKena() {
        initAudio();
        beep(160, 0.2, "square");
    }

    function suaraSelesai() {
        initAudio();
        beep(523, 0.15, "sine");
        setTimeout(function () { beep(659, 0.15, "sine"); }, 150);
        setTimeout(function () { beep(784, 0.25, "sine"); }, 300);
    }

    // ===== LEADERBOARD =====
    function ambilLeaderboard(kunci) {
        try {
            return JSON.parse(localStorage.getItem(kunci)) || [];
        } catch (e) {
            return [];
        }
    }

    function simpanSkor(kunci, nama, skor) {
        let data = ambilLeaderboard(kunci);
        data.push({ nama: nama || "Anonim", skor: skor });
        data.sort(function (a, b) { return b.skor - a.skor; });
        data = data.slice(0, 100);
        localStorage.setItem(kunci, JSON.stringify(data));
        tampilkanLeaderboard(kunci);
    }

    function tampilkanLeaderboard(kunci) {
        const el = document.getElementById(kunci === "lb_tangkap" ? "lbTangkap" : "lbSusun");
        if (!el) return;

        const data = ambilLeaderboard(kunci);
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

    tampilkanLeaderboard("lb_tangkap");
    tampilkanLeaderboard("lb_susun");

    // ===== MENU & NAMA =====
    const menuGame = document.getElementById("menuGame");
    const areaTangkap = document.getElementById("areaTangkap");
    const areaSusun = document.getElementById("areaSusun");
    const namaInput = document.getElementById("namaPemain");

    let namaPemain = "";

    window.mulaiGame = function (namaGame) {
        const nama = (namaInput.value || "").trim();

        if (nama === "") {
            alert("Isi nama kamu dulu ya!");
            namaInput.focus();
            return;
        }

        namaPemain = nama;

        menuGame.style.display = "none";
        areaTangkap.style.display = namaGame === "tangkap" ? "block" : "none";
        areaSusun.style.display = namaGame === "susun" ? "block" : "none";

        if (namaGame === "tangkap") {
            document.getElementById("namaTangkap").textContent = namaPemain;
            gambarAwalTangkap();
        } else {
            document.getElementById("namaSusun").textContent = namaPemain;
            mulaiSusun();
        }
    };

    function kembaliMenu() {
        areaTangkap.style.display = "none";
        areaSusun.style.display = "none";
        menuGame.style.display = "grid";
    }

    // ===== GAME 1: TANGKAP =====
    const kanvas = document.getElementById("kanvasTangkap");
    const ctx = kanvas.getContext("2d");

    const skorTangkapEl = document.getElementById("skorTangkap");
    const nyawaTangkapEl = document.getElementById("nyawaTangkap");
    const waktuTangkapEl = document.getElementById("waktuTangkap");
    const mulaiTangkapBtn = document.getElementById("mulaiTangkap");
    const kembaliTangkapBtn = document.getElementById("kembaliTangkap");
    const kiriTangkapBtn = document.getElementById("kiriTangkap");
    const kananTangkapBtn = document.getElementById("kananTangkap");

    const keranjang = { x: 360, y: 380, lebar: 90, tinggi: 28, kecepatan: 9 };

    let itemsJatuh = [];
    let skorTangkap = 0;
    let nyawaTangkap = 3;
    let waktuTangkap = 30;
    let jalanTangkap = false;
    let intervalTangkap = null;
    let animasiTangkap = null;

    const tombolKiri = { tekan: false };
    const tombolKanan = { tekan: false };

    function pasangTombol(el, obj) {
        if (!el) return;
        el.addEventListener("touchstart", function (e) { e.preventDefault(); obj.tekan = true; });
        el.addEventListener("touchend", function (e) { e.preventDefault(); obj.tekan = false; });
        el.addEventListener("mousedown", function () { obj.tekan = true; });
        el.addEventListener("mouseup", function () { obj.tekan = false; });
    }

    pasangTombol(kiriTangkapBtn, tombolKiri);
    pasangTombol(kananTangkapBtn, tombolKanan);

    document.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") tombolKiri.tekan = true;
        if (e.key === "ArrowRight") tombolKanan.tekan = true;
    });

    document.addEventListener("keyup", function (e) {
        if (e.key === "ArrowLeft") tombolKiri.tekan = false;
        if (e.key === "ArrowRight") tombolKanan.tekan = false;
    });

    function gambarAwalTangkap() {
        ctx.fillStyle = "#c8efb5";
        ctx.fillRect(0, 0, kanvas.width, kanvas.height);
        ctx.fillStyle = "#168344";
        ctx.font = "bold 22px Arial";
        ctx.textAlign = "center";
        ctx.fillText("Tekan 'Mulai' untuk bermain", kanvas.width / 2, kanvas.height / 2);
    }

    function mulaiTangkap() {
        if (jalanTangkap) return;
        initAudio();

        itemsJatuh = [];
        skorTangkap = 0;
        nyawaTangkap = 3;
        waktuTangkap = 30;
        jalanTangkap = true;

        keranjang.x = 360;
        skorTangkapEl.textContent = skorTangkap;
        nyawaTangkapEl.textContent = nyawaTangkap;
        waktuTangkapEl.textContent = waktuTangkap;

        for (let i = 0; i < 4; i++) buatItemJatuh();

        clearInterval(intervalTangkap);
        intervalTangkap = setInterval(function () {
            if (!jalanTangkap) return;
            waktuTangkap--;
            waktuTangkapEl.textContent = waktuTangkap;
            if (waktuTangkap <= 0) selesaiTangkap("Waktu habis!");
        }, 1000);

        loopTangkap();
    }

    function buatItemJatuh() {
        const jenis = Math.random() < 0.72 ? "baik" : "jahat";
        const emojiBaik = ["🦋", "🐸", "🌻", "🦗", "🌿"];
        const emojiJahat = ["🗑️", "🚯", "🔥"];

        itemsJatuh.push({
            x: Math.random() * (kanvas.width - 60) + 30,
            y: -20,
            emoji: jenis === "baik"
                ? emojiBaik[Math.floor(Math.random() * emojiBaik.length)]
                : emojiJahat[Math.floor(Math.random() * emojiJahat.length)],
            jenis: jenis,
            kecepatan: Math.random() * 2 + 2
        });
    }

    function selesaiTangkap(pesan) {
        jalanTangkap = false;
        clearInterval(intervalTangkap);
        cancelAnimationFrame(animasiTangkap);

        suaraSelesai();
        simpanSkor("lb_tangkap", namaPemain, skorTangkap);

        ctx.clearRect(0, 0, kanvas.width, kanvas.height);
        ctx.fillStyle = "#c8efb5";
        ctx.fillRect(0, 0, kanvas.width, kanvas.height);

        ctx.fillStyle = "#168344";
        ctx.font = "bold 28px Arial";
        ctx.textAlign = "center";
        ctx.fillText(pesan, kanvas.width / 2, 160);

        ctx.font = "bold 22px Arial";
        ctx.fillText("Skor akhir: " + skorTangkap, kanvas.width / 2, 210);
    }

    function loopTangkap() {
        if (!jalanTangkap) return;

        if (tombolKiri.tekan) keranjang.x -= keranjang.kecepatan;
        if (tombolKanan.tekan) keranjang.x += keranjang.kecepatan;

        keranjang.x = Math.max(0, Math.min(kanvas.width - keranjang.lebar, keranjang.x));

        itemsJatuh.forEach(function (item) {
            item.y += item.kecepatan;

            if (
                item.y + 30 >= keranjang.y &&
                item.y <= keranjang.y + keranjang.tinggi &&
                item.x >= keranjang.x &&
                item.x <= keranjang.x + keranjang.lebar
            ) {
                if (item.jenis === "baik") {
                    skorTangkap += 10;
                    skorTangkapEl.textContent = skorTangkap;
                    suaraTangkap();
                } else {
                    nyawaTangkap--;
                    nyawaTangkapEl.textContent = nyawaTangkap;
                    suaraKena();
                    if (nyawaTangkap <= 0) {
                        selesaiTangkap("Nyawa habis!");
                        return;
                    }
                }
                item.y = kanvas.height + 100;
            }

            if (item.y > kanvas.height) item.y = kanvas.height + 100;
        });

        itemsJatuh = itemsJatuh.filter(function (item) {
            return item.y < kanvas.height + 50;
        });

        while (itemsJatuh.length < 4) buatItemJatuh();

        renderTangkap();
        animasiTangkap = requestAnimationFrame(loopTangkap);
    }

    function renderTangkap() {
        ctx.clearRect(0, 0, kanvas.width, kanvas.height);
        ctx.fillStyle = "#c8efb5";
        ctx.fillRect(0, 0, kanvas.width, kanvas.height);

        ctx.font = "28px Arial";
        ctx.fillText("🌳", 50, 60);
        ctx.fillText("🌲", 720, 90);

        ctx.font = "30px Arial";
        itemsJatuh.forEach(function (item) {
            ctx.fillText(item.emoji, item.x, item.y);
        });

        ctx.fillStyle = "#8b5e34";
        ctx.fillRect(keranjang.x, keranjang.y, keranjang.lebar, keranjang.tinggi);
        ctx.fillStyle = "#a47148";
        ctx.fillRect(keranjang.x, keranjang.y, keranjang.lebar, 8);
    }

    mulaiTangkapBtn.addEventListener("click", mulaiTangkap);
    kembaliTangkapBtn.addEventListener("click", kembaliMenu);

    // ===== GAME 2: SUSUN =====
    const dataSusun = [
        { nama: "🦋 Kupu-Kupu", urutan: ["Telur", "Ulat", "Kepompong", "Kupu-Kupu"] },
        { nama: "🐸 Katak", urutan: ["Telur", "Berudu", "Katak Muda", "Katak Dewasa"] },
        { nama: "🦗 Belalang", urutan: ["Telur", "Nimfa", "Belalang Muda", "Belalang Dewasa"] },
        { nama: "🌱 Tumbuhan", urutan: ["Biji", "Kecambah", "Tumbuhan Muda", "Tumbuhan Dewasa"] }
    ];

    let indexSusun = 0;
    let skorSusun = 0;
    let dipilihSusun = [];

    const judulSusun = document.getElementById("judulSusun");
    const areaKartuSusun = document.getElementById("areaKartuSusun");
    const urutanDipilihEl = document.getElementById("urutanDipilih");
    const umpanSusun = document.getElementById("umpanSusun");
    const cekSusunBtn = document.getElementById("cekSusun");
    const lanjutSusunBtn = document.getElementById("lanjutSusun");
    const kembaliSusunBtn = document.getElementById("kembaliSusun");
    const skorSusunEl = document.getElementById("skorSusun");
    const nomorSusunEl = document.getElementById("nomorSusun");

    function mulaiSusun() {
        indexSusun = 0;
        skorSusun = 0;
        skorSusunEl.textContent = skorSusun;
        tampilkanSoalSusun();
    }

    function acakArray(arr) {
        return arr.slice().sort(function () { return Math.random() - 0.5; });
    }

    function tampilkanSoalSusun() {
        const data = dataSusun[indexSusun];
        judulSusun.textContent = data.nama;
        nomorSusunEl.textContent = (indexSusun + 1) + " / " + dataSusun.length;

        dipilihSusun = [];
        urutanDipilihEl.textContent = "";
        umpanSusun.textContent = "";
        umpanSusun.className = "umpan-balik";
        lanjutSusunBtn.style.display = "none";
        areaKartuSusun.innerHTML = "";

        const kartuAcak = acakArray(data.urutan);

        kartuAcak.forEach(function (tahap) {
            const div = document.createElement("div");
            div.className = "kartu";
            div.textContent = tahap;

            div.addEventListener("click", function () {
                if (div.classList.contains("dipilih")) return;
                div.classList.add("dipilih");
                dipilihSusun.push(tahap);
                urutanDipilihEl.textContent = "Pilihanmu: " + dipilihSusun.join(" → ");
                suaraTangkap();
            });

            areaKartuSusun.appendChild(div);
        });
    }

    cekSusunBtn.addEventListener("click", function () {
        const data = dataSusun[indexSusun];

        if (dipilihSusun.length !== data.urutan.length) {
            umpanSusun.textContent = "Susun semua kartu dulu ya!";
            umpanSusun.className = "umpan-balik salah";
            suaraSalah();
            return;
        }

        const benar = dipilihSusun.every(function (val, i) {
            return val === data.urutan[i];
        });

        if (benar) {
            skorSusun += 25;
            skorSusunEl.textContent = skorSusun;
            umpanSusun.textContent = "🎉 Benar! Hebat!";
            umpanSusun.className = "umpan-balik benar";
            suaraBenar();
            lanjutSusunBtn.style.display = "inline-block";
        } else {
            umpanSusun.textContent = "😢 Belum tepat. Coba susun ulang!";
            umpanSusun.className = "umpan-balik salah";
            suaraSalah();

            dipilihSusun = [];
            urutanDipilihEl.textContent = "";
            areaKartuSusun.querySelectorAll(".kartu").forEach(function (k) {
                k.classList.remove("dipilih");
            });
        }
    });

    lanjutSusunBtn.addEventListener("click", function () {
        if (indexSusun < dataSusun.length - 1) {
            indexSusun++;
            tampilkanSoalSusun();
        } else {
            suaraSelesai();
            simpanSkor("lb_susun", namaPemain, skorSusun);
            umpanSusun.textContent = "🏁 Selesai! Skor akhir: " + skorSusun;
            umpanSusun.className = "umpan-balik benar";
            lanjutSusunBtn.style.display = "none";
        }
    });

    kembaliSusunBtn.addEventListener("click", kembaliMenu);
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