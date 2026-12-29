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

    // ===== AUDIO (Web Audio API) =====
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

    function suaraKlik() {
        initAudio();
        beep(440, 0.06, "triangle");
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

    function suaraSelesai() {
        initAudio();
        beep(523, 0.15, "sine");
        setTimeout(function () { beep(659, 0.15, "sine"); }, 150);
        setTimeout(function () { beep(784, 0.25, "sine"); }, 300);
    }

    // ===== DATA SOAL =====
    const soalList = [
        {
            tanya: "Apa yang dimaksud dengan siklus hidup?",
            opsi: [
                "Tahapan perubahan makhluk hidup dari lahir sampai dewasa",
                "Proses tumbuhan berfotosintesis",
                "Cara hewan mencari makanan",
                "Proses pelapukan batuan"
            ],
            benar: "Tahapan perubahan makhluk hidup dari lahir sampai dewasa"
        },
        {
            tanya: "Urutan siklus hidup kupu-kupu yang benar adalah...",
            opsi: [
                "Telur → Ulat → Kepompong → Kupu-kupu",
                "Telur → Kepompong → Ulat → Kupu-kupu",
                "Ulat → Telur → Kepompong → Kupu-kupu",
                "Kepompong → Ulat → Telur → Kupu-kupu"
            ],
            benar: "Telur → Ulat → Kepompong → Kupu-kupu"
        },
        {
            tanya: "Hewan yang mengalami metamorfosis sempurna adalah...",
            opsi: ["Belalang", "Kecoak", "Katak", "Jangkrik"],
            benar: "Katak"
        },
        {
            tanya: "Hewan yang mengalami metamorfosis tidak sempurna adalah...",
            opsi: ["Kupu-kupu", "Lalat", "Belalang", "Nyamuk"],
            benar: "Belalang"
        },
        {
            tanya: "Tahapan pertama dalam siklus hidup tumbuhan biji adalah...",
            opsi: ["Kecambah", "Biji", "Tumbuhan muda", "Daun"],
            benar: "Biji"
        },
        {
            tanya: "Proses tumbuhan membuat makanan dengan bantuan cahaya matahari disebut...",
            opsi: ["Respirasi", "Fotosintesis", "Penguapan", "Pengembunan"],
            benar: "Fotosintesis"
        },
        {
            tanya: "Bagian tumbuhan yang berfungsi menyerap air dari tanah adalah...",
            opsi: ["Daun", "Batang", "Akar", "Bunga"],
            benar: "Akar"
        },
        {
            tanya: "Manakah yang BUKAN cara menjaga kelestarian makhluk hidup?",
            opsi: [
                "Menanam pohon",
                "Membuang sampah ke sungai",
                "Menghemat air",
                "Melindungi hewan langka"
            ],
            benar: "Membuang sampah ke sungai"
        }
    ];

    let indexSoal = 0;
    let skor = 0;
    let sudahJawab = false;

    const skorEl = document.getElementById("skor");
    const nomorSoalEl = document.getElementById("nomorSoal");
    const progresBar = document.getElementById("progresBar");
    const pertanyaanEl = document.getElementById("pertanyaan");
    const areaOpsi = document.getElementById("areaOpsi");
    const umpanBalik = document.getElementById("umpanBalik");
    const lanjutBtn = document.getElementById("lanjutBtn");
    const resetBtn = document.getElementById("resetBtn");

    function muatSoal() {
        sudahJawab = false;
        const soal = soalList[indexSoal];

        pertanyaanEl.textContent = soal.tanya;
        nomorSoalEl.textContent = (indexSoal + 1) + " / " + soalList.length;
        progresBar.style.width = (indexSoal / soalList.length) * 100 + "%";

        areaOpsi.innerHTML = "";
        umpanBalik.textContent = "";
        umpanBalik.className = "umpan-balik";
        lanjutBtn.style.display = "none";

        const opsiAcak = soal.opsi.slice().sort(function () {
            return Math.random() - 0.5;
        });

        opsiAcak.forEach(function (opsi) {
            const btn = document.createElement("button");
            btn.className = "opsi";
            btn.textContent = opsi;

            btn.addEventListener("click", function () {
                if (sudahJawab) return;
                suaraKlik();
                cekOpsi(btn, opsi, soal.benar);
            });

            areaOpsi.appendChild(btn);
        });
    }

    function cekOpsi(btn, dipilih, benar) {
        sudahJawab = true;

        areaOpsi.querySelectorAll(".opsi").forEach(function (b) {
            if (b.textContent === benar) {
                b.classList.add("benar");
            }
        });

        if (dipilih === benar) {
            skor += 10;
            skorEl.textContent = skor;
            umpanBalik.textContent = "🎉 Benar! Hebat!";
            umpanBalik.className = "umpan-balik benar";
            suaraBenar();
        } else {
            btn.classList.add("salah");
            umpanBalik.textContent = "😢 Belum tepat. Jawaban benar: " + benar;
            umpanBalik.className = "umpan-balik salah";
            suaraSalah();
        }

        if (indexSoal < soalList.length - 1) {
            lanjutBtn.style.display = "inline-block";
        } else {
            progresBar.style.width = "100%";
            umpanBalik.textContent += " | Selesai! Skor akhir: " + skor;
            suaraSelesai();
        }
    }

    lanjutBtn.addEventListener("click", function () {
        if (indexSoal < soalList.length - 1) {
            indexSoal++;
            muatSoal();
        }
    });

    resetBtn.addEventListener("click", function () {
        indexSoal = 0;
        skor = 0;
        skorEl.textContent = skor;
        muatSoal();
        suaraKlik();
    });

    muatSoal();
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