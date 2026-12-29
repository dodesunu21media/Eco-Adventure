const sidebar = document.getElementById("sidebar");
const toggle = document.getElementById("sidebarToggle");
const overlay = document.getElementById("sidebarOverlay");

toggle.addEventListener("click", function() {
    sidebar.classList.toggle("active");
    document.body.classList.toggle("menu-open");
});

overlay.addEventListener("click", function() {
    sidebar.classList.remove("active");
    document.body.classList.remove("menu-open");
});

// SLIDESHOW ECO ADVENTURE

const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");

const nextBtn = document.getElementById("nextSlide");
const prevBtn = document.getElementById("prevSlide");

let currentSlide = 0;

// Fungsi menampilkan slide
function showSlide(index) {

    slides.forEach(slide => {
        slide.classList.remove("active");
    });

    dots.forEach(dot => {
        dot.classList.remove("active");
    });

    currentSlide = (index + slides.length) % slides.length;

    slides[currentSlide].classList.add("active");
    dots[currentSlide].classList.add("active");
}

// Tombol berikutnya
nextBtn.addEventListener("click", function() {
    showSlide(currentSlide + 1);
});

// Tombol sebelumnya
prevBtn.addEventListener("click", function() {
    showSlide(currentSlide - 1);
});

// Klik titik indikator
dots.forEach(dot => {
    dot.addEventListener("click", function() {
        showSlide(Number(this.dataset.slide));
    });
});

// Berganti otomatis setiap 5 detik
setInterval(function() {
    showSlide(currentSlide + 1);
}, 5000);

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
