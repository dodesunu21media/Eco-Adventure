(function () {
    const KUNCI_MUSIK = "eco_musik_on";
    const audio = new Audio("musik.mp3");
    audio.loop = true;
    audio.volume = 0.35;

    let sudahCoba = false;
    let tombol = null;

    function statusAwal() {
        const saved = localStorage.getItem(KUNCI_MUSIK);
        return saved === null ? true : saved === "1";
    }

    let musikAktif = statusAwal();

    function buatTombol() {
        tombol = document.createElement("button");
        tombol.id = "tombolMusik";
        tombol.type = "button";
        tombol.style.cssText = `
            position: fixed;
            right: 15px;
            bottom: 15px;
            z-index: 2000;
            background: #078b38;
            color: white;
            border: none;
            border-radius: 50%;
            width: 46px;
            height: 46px;
            font-size: 20px;
            cursor: pointer;
            box-shadow: 0 3px 10px rgba(0,0,0,0.2);
        `;
        tombol.innerHTML = musikAktif ? "🔊" : "🔇";
        tombol.title = "Musik latar";

        tombol.addEventListener("click", function () {
            musikAktif = !musikAktif;
            localStorage.setItem(KUNCI_MUSIK, musikAktif ? "1" : "0");
            tombol.innerHTML = musikAktif ? "🔊" : "🔇";
            if (musikAktif) {
                audio.play().catch(function () {});
            } else {
                audio.pause();
            }
        });

        document.body.appendChild(tombol);
    }

    function cobaPutar() {
        if (!musikAktif || sudahCoba) return;
        sudahCoba = true;
        audio.play().catch(function () {
            sudahCoba = false;
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        buatTombol();
        // coba putar, kalau ditolak browser tunggu interaksi
        cobaPutar();
    });

    // Unlock audio saat interaksi pertama
    document.addEventListener("pointerdown", cobaPutar, { once: true });
    document.addEventListener("touchstart", cobaPutar, { once: true });
    document.addEventListener("keydown", cobaPutar, { once: true });
})();