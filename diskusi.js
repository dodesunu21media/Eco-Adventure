document.addEventListener("DOMContentLoaded", function () {

    // SIDEBAR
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

    // CHAT
    const areaChat = document.getElementById("areaChat");
    const namaInput = document.getElementById("namaChat");
    const pesanInput = document.getElementById("pesanChat");
    const kirimBtn = document.getElementById("kirimChat");
    const hapusBtn = document.getElementById("hapusChat");

    const kunciPenyimpanan = "eco_adventure_chat";
    const namaSaya = "Saya";

    function ambilPesan() {
        try {
            return JSON.parse(localStorage.getItem(kunciPenyimpanan)) || [];
        } catch (e) {
            return [];
        }
    }

    function simpanPesan(data) {
        localStorage.setItem(kunciPenyimpanan, JSON.stringify(data));
    }

    function formatWaktu(iso) {
        const d = new Date(iso);
        return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    }

    function renderPesan() {
        const data = ambilPesan();
        areaChat.innerHTML = "";

        if (data.length === 0) {
            const kosong = document.createElement("p");
            kosong.style.textAlign = "center";
            kosong.style.color = "#888";
            kosong.style.marginTop = "20px";
            kosong.textContent = "Belum ada diskusi. Mulai kirim pesan pertama!";
            areaChat.appendChild(kosong);
            return;
        }

        data.forEach(function (msg) {
            const div = document.createElement("div");
            div.className = "pesan " + (msg.nama === namaSaya ? "saya" : "lain");

            const nama = document.createElement("div");
            nama.className = "nama-pengirim";
            nama.textContent = msg.nama;

            const isi = document.createElement("div");
            isi.className = "isi-pesan";
            isi.textContent = msg.pesan;

            const waktu = document.createElement("div");
            waktu.className = "waktu-pesan";
            waktu.textContent = formatWaktu(msg.waktu);

            div.appendChild(nama);
            div.appendChild(isi);
            div.appendChild(waktu);

            areaChat.appendChild(div);
        });

        areaChat.scrollTop = areaChat.scrollHeight;
    }

    function kirimPesan() {
        const nama = (namaInput.value || "").trim();
        const pesan = (pesanInput.value || "").trim();

        if (nama === "" || pesan === "") {
            alert("Isi nama dan pesan dulu ya!");
            return;
        }

        const data = ambilPesan();
        data.push({
            nama: nama,
            pesan: pesan,
            waktu: new Date().toISOString()
        });

        simpanPesan(data);
        pesanInput.value = "";
        renderPesan();
    }

    kirimBtn.addEventListener("click", kirimPesan);

    pesanInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            kirimPesan();
        }
    });

    hapusBtn.addEventListener("click", function () {
        if (confirm("Hapus semua pesan diskusi?")) {
            localStorage.removeItem(kunciPenyimpanan);
            renderPesan();
        }
    });

    renderPesan();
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