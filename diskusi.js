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

    // ===== FIREBASE CONFIG =====
    const firebaseConfig = {
        apiKey: "AIzaSyDR36mmIVRa_aVuTX8hD0Z-83V58c8B75o",
        authDomain: "eco-adventure-266fc.firebaseapp.com",
        databaseURL: "https://eco-adventure-266fc-default-rtdb.asia-southeast1.firebasedatabase.app",
        projectId: "eco-adventure-266fc",
        storageBucket: "eco-adventure-266fc.firebasestorage.app",
        messagingSenderId: "385854357557",
        appId: "1:385854357557:web:ba6aa77499c572a84ab17c",
        measurementId: "G-NSDSJT2CXE"
    };

    if (typeof firebase === "undefined") {
        console.error("Firebase SDK belum termuat.");
        return;
    }

    firebase.initializeApp(firebaseConfig);
    const db = firebase.database().ref("chat_eco");

    const areaChat = document.getElementById("areaChat");
    const namaInput = document.getElementById("namaChat");
    const pesanInput = document.getElementById("pesanChat");
    const kirimBtn = document.getElementById("kirimChat");
    const statusKoneksi = document.getElementById("statusKoneksi");

    function waktuSekarang() {
        const d = new Date();
        return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    }

    function renderPesan(pesanList) {
        areaChat.innerHTML = "";

        if (pesanList.length === 0) {
            const kosong = document.createElement("p");
            kosong.style.textAlign = "center";
            kosong.style.color = "#888";
            kosong.textContent = "Belum ada diskusi. Mulai kirim pesan pertama!";
            areaChat.appendChild(kosong);
            return;
        }

        pesanList.forEach(function (msg) {
            const div = document.createElement("div");
            div.className = "pesan lain";

            const nama = document.createElement("div");
            nama.className = "nama-pengirim";
            nama.textContent = msg.nama || "Anonim";

            const isi = document.createElement("div");
            isi.className = "isi-pesan";
            isi.textContent = msg.pesan || "";

            const waktu = document.createElement("div");
            waktu.className = "waktu-pesan";
            waktu.textContent = msg.waktu || "";

            div.appendChild(nama);
            div.appendChild(isi);
            div.appendChild(waktu);
            areaChat.appendChild(div);
        });

        areaChat.scrollTop = areaChat.scrollHeight;
    }

    // Ambil history chat secara realtime
    db.on("value", function (snapshot) {
        const data = snapshot.val();
        const list = data ? Object.values(data) : [];
        list.sort(function (a, b) {
            return (a.timestamp || 0) - (b.timestamp || 0);
        });
        renderPesan(list);
        if (statusKoneksi) statusKoneksi.textContent = "Terhubung (history tersimpan)";
    }, function (error) {
        console.error("Firebase error:", error);
        if (statusKoneksi) statusKoneksi.textContent = "Gagal terhubung: " + error.code;
    });

    function kirimPesan() {
        const nama = (namaInput.value || "").trim() || "Anonim";
        const pesan = (pesanInput.value || "").trim();

        if (pesan === "") {
            alert("Tulis pesan dulu ya!");
            return;
        }

        db.push({
            nama: nama,
            pesan: pesan,
            waktu: waktuSekarang(),
            timestamp: Date.now()
        });

        pesanInput.value = "";
    }

    kirimBtn.addEventListener("click", kirimPesan);

    pesanInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") kirimPesan();
    });
});