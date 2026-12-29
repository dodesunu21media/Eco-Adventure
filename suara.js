(function () {
    let audioCtx = null;
    let siap = false;

    function bukaAudio() {
        if (!audioCtx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) audioCtx = new AudioCtx();
        }
        if (audioCtx && audioCtx.state === "suspended") {
            audioCtx.resume();
        }
        siap = true;
    }

    // Unlock audio saat sentuhan/klik pertama
    document.addEventListener("pointerdown", bukaAudio, { once: true });
    document.addEventListener("touchstart", bukaAudio, { once: true });
    document.addEventListener("keydown", bukaAudio, { once: true });

    function bunyiKlik() {
        if (!audioCtx) return;
        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);

        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.07);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + 0.08);
    }

    document.addEventListener("click", function (e) {
        const target = e.target.closest("button, a, .menu-card, .game-card, .kartu, .opsi, .dot");
        if (target) {
            bukaAudio();
            bunyiKlik();
        }
    });

    document.addEventListener("keydown", function (e) {
        if ((e.key === "Enter" || e.key === " ") && e.target.matches("button, a")) {
            bukaAudio();
            bunyiKlik();
        }
    });
})();