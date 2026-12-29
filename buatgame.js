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

    const jenisSelect = document.getElementById("jenisGame");
    const areaForm = document.getElementById("areaForm");
    const buatBtn = document.getElementById("buatBtn");
    const hasilLink = document.getElementById("hasilLink");
    const linkGame = document.getElementById("linkGame");
    const copyBtn = document.getElementById("copyBtn");
    const cobaLink = document.getElementById("cobaLink");

    // FORM QUIZ SOLO
    function buatFormQuiz() {
        areaForm.innerHTML = `
            <div class="config-item">
                <h4>Soal Quiz Solo</h4>
                <p style="font-size:13px;color:#555;">Satu pemain menjawab soal pilihan ganda.</p>
            </div>
            <div id="daftarSoal"></div>
            <button id="tambahSoalBtn" class="btn-tambah">
                <i class="bi bi-plus-circle"></i> Tambah Soal
            </button>
        `;

        const daftarSoal = document.getElementById("daftarSoal");
        const tambahSoalBtn = document.getElementById("tambahSoalBtn");
        let nomor = 0;

        function tambahSoal() {
            nomor++;
            const div = document.createElement("div");
            div.className = "soal-item";
            div.innerHTML = `
                <h4>Soal ${nomor}</h4>
                <input type="text" class="pertanyaan" placeholder="Tulis pertanyaan...">
                <div class="opsi-baris">
                    <input type="text" class="opsi-1" placeholder="Opsi A">
                    <input type="text" class="opsi-2" placeholder="Opsi B">
                    <input type="text" class="opsi-3" placeholder="Opsi C">
                    <input type="text" class="opsi-4" placeholder="Opsi D">
                </div>
                <label>Jawaban benar:</label>
                <select class="jawaban">
                    <option value="0">Opsi A</option>
                    <option value="1">Opsi B</option>
                    <option value="2">Opsi C</option>
                    <option value="3">Opsi D</option>
                </select>
            `;
            daftarSoal.appendChild(div);
        }

        tambahSoalBtn.addEventListener("click", tambahSoal);
        tambahSoal();
    }

    // FORM MULTIPLAYER
    function buatFormMultiplayer() {
        areaForm.innerHTML = `
            <div class="config-item">
                <h4>Adu Cepat Tebak</h4>
                <p style="font-size:13px;color:#555;">
                    Setiap ronde menampilkan emoji/petunjuk. Pemain pertama yang menekan tombol namanya
                    dan benar akan mendapat poin.
                </p>
                <label>Jumlah Pemain (1–4)</label>
                <input type="number" id="jumlahPemain" value="4" min="1" max="4">
                <label>Waktu per ronde (detik)</label>
                <input type="number" id="waktuPerSoal" value="10" min="3" max="30">
            </div>
            <div id="daftarSoal"></div>
            <button id="tambahSoalBtn" class="btn-tambah">
                <i class="bi bi-plus-circle"></i> Tambah Ronde
            </button>
        `;

        const daftarSoal = document.getElementById("daftarSoal");
        const tambahSoalBtn = document.getElementById("tambahSoalBtn");
        let nomor = 0;

        function tambahSoal() {
            nomor++;
            const div = document.createElement("div");
            div.className = "soal-item";
            div.innerHTML = `
                <h4>Ronde ${nomor}</h4>
                <input type="text" class="petunjuk" placeholder="Emoji atau petunjuk (contoh: 🦋)">
                <input type="text" class="jawaban-benar" placeholder="Jawaban benar (contoh: Kupu-kupu)">
            `;
            daftarSoal.appendChild(div);
        }

        tambahSoalBtn.addEventListener("click", tambahSoal);
        tambahSoal();
    }

    function renderForm() {
        const jenis = jenisSelect.value;
        if (jenis === "quizsolo") buatFormQuiz();
        else buatFormMultiplayer();
    }

    jenisSelect.addEventListener("change", renderForm);
    renderForm();

    buatBtn.addEventListener("click", function () {
        const namaPembuat = (document.getElementById("namaPembuat").value || "").trim();
        const judul = (document.getElementById("judulGame").value || "").trim();
        const deskripsi = (document.getElementById("deskripsiGame").value || "").trim();
        const jenis = jenisSelect.value;
        const leaderboard = document.getElementById("pakaiLeaderboard").checked;

        if (judul === "") {
            alert("Isi judul game dulu ya!");
            return;
        }

        let dataGame = { namaPembuat, judul, deskripsi, jenis, leaderboard };

        if (jenis === "quizsolo") {
            const items = document.querySelectorAll(".soal-item");
            const soal = [];

            items.forEach(function (item, index) {
                const pertanyaan = item.querySelector(".pertanyaan").value.trim();
                const opsi = [
                    item.querySelector(".opsi-1").value.trim(),
                    item.querySelector(".opsi-2").value.trim(),
                    item.querySelector(".opsi-3").value.trim(),
                    item.querySelector(".opsi-4").value.trim()
                ];
                const jawaban = parseInt(item.querySelector(".jawaban").value);

                if (pertanyaan === "" || opsi.some(o => o === "")) {
                    alert("Soal " + (index + 1) + " belum lengkap!");
                    throw new Error("Lengkapkan soal");
                }
                soal.push({ pertanyaan, opsi, jawaban });
            });

            if (soal.length === 0) {
                alert("Tambahkan minimal 1 soal!");
                return;
            }
            dataGame.soal = soal;
        }

        if (jenis === "multiplayer") {
            const jumlah = parseInt(document.getElementById("jumlahPemain").value) || 4;
            if (jumlah < 1 || jumlah > 4) {
                alert("Jumlah pemain harus 1 sampai 4!");
                return;
            }

            const items = document.querySelectorAll(".soal-item");
            const ronde = [];

            items.forEach(function (item, index) {
                const petunjuk = item.querySelector(".petunjuk").value.trim();
                const jawabanBenar = item.querySelector(".jawaban-benar").value.trim();

                if (petunjuk === "" || jawabanBenar === "") {
                    alert("Ronde " + (index + 1) + " belum lengkap!");
                    throw new Error("Lengkapkan ronde");
                }
                ronde.push({ petunjuk, jawabanBenar });
            });

            if (ronde.length === 0) {
                alert("Tambahkan minimal 1 ronde!");
                return;
            }
            dataGame.ronde = ronde;
            dataGame.jumlahPemain = jumlah;
            dataGame.waktuPerSoal = parseInt(document.getElementById("waktuPerSoal").value) || 10;
        }

        const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(dataGame))));
        const baseUrl = new URL("play.html", window.location.href).href;
        const link = baseUrl + "?game=" + encoded;

        linkGame.value = link;
        cobaLink.href = link;
        hasilLink.style.display = "block";
    });

    copyBtn.addEventListener("click", function () {
        linkGame.select();
        document.execCommand("copy");
        alert("Link disalin!");
    });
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