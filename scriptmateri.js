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

    // SLIDE MATERI
    const slides = document.querySelectorAll(".slide");
    const nextButton = document.getElementById("nextMateri");
    const prevButton = document.getElementById("prevMateri");
    const nomorSlide = document.getElementById("nomorSlide");

    let slideAktif = 0;

    function tampilkanSlide(index) {

        slides.forEach(function(slide, i) {
            slide.classList.remove("active");

            if (i === index) {
                slide.classList.add("active");
            }
        });

        nomorSlide.textContent =
            (index + 1) + " / " + slides.length;

        prevButton.disabled = index === 0;
        nextButton.disabled = index === slides.length - 1;
    }

    nextButton.addEventListener("click", function() {
        if (slideAktif < slides.length - 1) {
            slideAktif++;
            tampilkanSlide(slideAktif);
        }
    });

    prevButton.addEventListener("click", function() {
        if (slideAktif > 0) {
            slideAktif--;
            tampilkanSlide(slideAktif);
        }
    });

    tampilkanSlide(slideAktif);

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