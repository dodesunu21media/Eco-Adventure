document.addEventListener("DOMContentLoaded", function () {

    // Kalau sudah pernah buka (sessionStorage sudah ada), langsung ke beranda
    if (sessionStorage.getItem("eco_loading_done") === "1") {
        window.location.replace("beranda.html");
        return;
    }

    const progressBar = document.getElementById("progressBar");
    const persen = document.getElementById("persen");
    const playBtn = document.getElementById("playBtn");

    let nilai = 0;

    const interval = setInterval(function () {
        nilai += Math.floor(Math.random() * 8) + 2;

        if (nilai >= 100) {
            nilai = 100;
            progressBar.style.width = "100%";
            persen.textContent = "100%";
            clearInterval(interval);

            // Tandai sudah lewat loading
            sessionStorage.setItem("eco_loading_done", "1");

            if (playBtn) playBtn.style.display = "inline-block";
        } else {
            progressBar.style.width = nilai + "%";
            persen.textContent = nilai + "%";
        }
    }, 120);

    if (playBtn) {
        playBtn.addEventListener("click", function () {
            sessionStorage.setItem("eco_loading_done", "1");
            window.location.href = "beranda.html";
        });
    }
});