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

    const pertanyaanList = [
        "Bagaimana tampilan ECO ADVENTURE secara keseluruhan?",
        "Apakah materi mudah dipahami?",
        "Bagaimana kualitas games/kuis?",
        "Apakah navigasi website mudah digunakan?",
        "Seberapa besar manfaat ECO ADVENTURE untuk belajar?"
    ];

    const daftarPertanyaan = document.getElementById("daftarPertanyaan");
    const namaInput = document.getElementById("namaSurvey");
    const saranInput = document.getElementById("saranSurvey");
    const kirimBtn = document.getElementById("kirimSurvey");
    const terimaKasih = document.getElementById("terimaKasih");
    const ringkasan = document.getElementById("ringkasanSurvey");
    const rekapEl = document.getElementById("rekapSurvey");
    const hapusBtn = document.getElementById("hapusSurvey");

    const kunci = "eco_survey_data";

    function buatPertanyaan() {
        pertanyaanList.forEach(function (teks, i) {
            const div = document.createElement("div");
            div.className = "pertanyaan-item";

            let skalaHtml = '<div class="skala">';
            for (let nilai = 1; nilai <= 5; nilai++) {
                skalaHtml += `
                    <label>
                        <input type="radio" name="q${i}" value="${nilai}">
                        ${nilai}
                    </label>
                `;
            }
            skalaHtml += "</div>";

            div.innerHTML = `<p>${i + 1}. ${teks}</p>${skalaHtml}`;
            daftarPertanyaan.appendChild(div);
        });
    }

    function ambilData() {
        try {
            return JSON.parse(localStorage.getItem(kunci)) || [];
        } catch (e) {
            return [];
        }
    }

    function simpanData(data) {
        localStorage.setItem(kunci, JSON.stringify(data));
    }

    function tampilkanRekap() {
        const data = ambilData();
        if (data.length === 0) {
            rekapEl.textContent = "Belum ada data.";
            return;
        }

        let total = 0;
        let jumlahNilai = 0;

        data.forEach(function (d) {
            d.jawaban.forEach(function (v) {
                total += v;
                jumlahNilai++;
            });
        });

        const rataRata = (total / jumlahNilai).toFixed(2);

        let html = "";
        html += `<p><strong>Total responden:</strong> ${data.length}</p>`;
        html += `<p><strong>Rata-rata penilaian:</strong> ${rataRata} / 5</p>`;
        html += "<p><strong>Responden terakhir:</strong></p>";
        const terakhir = data.slice(-5).reverse();
        terakhir.forEach(function (d) {
            html += `<p>• ${d.nama || "Anonim"} — rata-rata ${(d.jawaban.reduce((a, b) => a + b, 0) / d.jawaban.length).toFixed(1)}</p>`;
        });

        rekapEl.innerHTML = html;
    }

    buatPertanyaan();

    kirimBtn.addEventListener("click", function () {
        const jawaban = [];
        for (let i = 0; i < pertanyaanList.length; i++) {
            const dipilih = document.querySelector(`input[name="q${i}"]:checked`);
            if (!dipilih) {
                alert("Jawab semua pertanyaan dulu ya!");
                return;
            }
            jawaban.push(parseInt(dipilih.value));
        }

        const nama = (namaInput.value || "").trim() || "Anonim";
        const saran = (saranInput.value || "").trim();

        const data = ambilData();
        data.push({
            nama: nama,
            jawaban: jawaban,
            saran: saran,
            waktu: new Date().toISOString()
        });
        simpanData(data);

        const rata = (jawaban.reduce((a, b) => a + b, 0) / jawaban.length).toFixed(2);
        ringkasan.innerHTML = `
            <p>Nama: <strong>${nama}</strong></p>
            <p>Rata-rata penilaian: <strong>${rata} / 5</strong></p>
            <p>Saran: ${saran || "-"}</p>
        `;
        terimaKasih.style.display = "block";

        tampilkanRekap();
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    });

    hapusBtn.addEventListener("click", function () {
        if (confirm("Hapus semua data survey?")) {
            localStorage.removeItem(kunci);
            tampilkanRekap();
            terimaKasih.style.display = "none";
        }
    });

    tampilkanRekap();
});