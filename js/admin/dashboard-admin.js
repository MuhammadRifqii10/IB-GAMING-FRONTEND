/* =========================================================
   DASHBOARD ADMIN — IB Gaming
   Countdown timer Status Unit PlayStation
   - Tidak menggunakan localStorage / sessionStorage / cookie
   - Setiap unit "Digunakan" berjalan independen
========================================================= */

(function () {
    'use strict';

    var STATUS_TEXT = {
        available: 'Tersedia',
        occupied: 'Digunakan'
    };

    /* Ubah "HH:MM:SS" menjadi total detik. Return null jika format tidak valid. */
    function parseTime(text) {
        var match = /^(\d{1,2}):(\d{2}):(\d{2})$/.exec((text || '').trim());
        if (!match) {
            return null;
        }
        return (+match[1]) * 3600 + (+match[2]) * 60 + (+match[3]);
    }

    /* Ubah total detik menjadi "HH:MM:SS" (tidak pernah negatif). */
    function formatTime(totalSeconds) {
        var s = Math.max(0, totalSeconds);
        var h = Math.floor(s / 3600);
        var m = Math.floor((s % 3600) / 60);
        var sec = s % 60;
        return [h, m, sec].map(function (n) {
            return String(n).padStart(2, '0');
        }).join(':');
    }

    /* Baca status unit dari class card. */
    function getUnitStatus(card) {
        return card.classList.contains('occupied') ? 'occupied' : 'available';
    }

    /* Ubah status card + teks status (dipakai saat timer habis). */
    function setUnitStatus(card, status) {
        card.classList.remove('available', 'occupied');
        card.classList.add(status);

        var statusEl = card.querySelector('.unit-status');
        var dot = statusEl ? statusEl.querySelector('.unit-status-dot') : null;

        if (statusEl && dot) {
            // Hapus semua text node, lalu tambahkan teks status baru setelah titik
            Array.prototype.slice.call(statusEl.childNodes).forEach(function (node) {
                if (node.nodeType === Node.TEXT_NODE) {
                    statusEl.removeChild(node);
                }
            });
            statusEl.appendChild(document.createTextNode(' ' + STATUS_TEXT[status]));
        }
    }

    function initUnitTimers() {
        var cards = document.querySelectorAll('.unit-panel .unit-card');
        var timers = [];

        cards.forEach(function (card) {
            var timerEl = card.querySelector('.unit-timer');
            if (!timerEl) return;

            var status = getUnitStatus(card);

            // Unit Tersedia selalu menampilkan "-"
            if (status !== 'occupied') {
                timerEl.textContent = '-';
                return;
            }

            var seconds = parseTime(timerEl.textContent);
            if (seconds === null) return;

            timerEl.textContent = formatTime(seconds);

            // Simpan waktu berakhir agar countdown akurat (tidak drift)
            timers.push({
                card: card,
                el: timerEl,
                endAt: Date.now() + seconds * 1000,
                done: seconds <= 0
            });
        });

        if (!timers.length) return;

        function tick() {
            var now = Date.now();
            var active = 0;

            timers.forEach(function (timer) {
                if (timer.done) return;

                // Jika status berubah dari luar, hentikan timer ini
                if (getUnitStatus(timer.card) !== 'occupied') {
                    timer.done = true;
                    timer.el.textContent = '-';
                    return;
                }

                var remaining = Math.max(0, Math.ceil((timer.endAt - now) / 1000));
                timer.el.textContent = formatTime(remaining);

                if (remaining === 0) {
                    timer.done = true;
                    // Sewa habis: unit kembali tersedia
                    setUnitStatus(timer.card, 'available');
                    timer.el.textContent = '-';
                    return;
                }

                active++;
            });

            if (active === 0) {
                clearInterval(intervalId);
            }
        }

        // Proses timer yang sudah 00:00:00 saat halaman dibuka
        timers.forEach(function (timer) {
            if (timer.done) {
                setUnitStatus(timer.card, 'available');
                timer.el.textContent = '-';
            }
        });

        var intervalId = setInterval(tick, 1000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initUnitTimers);
    } else {
        initUnitTimers();
    }
})();

