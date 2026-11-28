/* =========================================================
   SEWA PS — IB Gaming Admin
   - Pemilihan card unit (klik seluruh area card, kecuali Lihat Detail)
   - Update panel Unit Dipilih secara real-time
   - Countdown timer real-time independen untuk setiap unit Digunakan
   - Tanpa localStorage, sessionStorage, cookie, atau penyimpanan browser
========================================================= */

(function () {
    'use strict';

    var STATUS_LABEL = {
        available: 'Tersedia',
        occupied: 'Digunakan'
    };

    function parseTime(text) {
        var match = /^(\d{1,2}):(\d{2}):(\d{2})$/.exec((text || '').trim());
        if (!match) {
            return null;
        }
        return (+match[1]) * 3600 + (+match[2]) * 60 + (+match[3]);
    }

    function formatTime(totalSeconds) {
        var s = Math.max(0, totalSeconds);
        var h = Math.floor(s / 3600);
        var m = Math.floor((s % 3600) / 60);
        var sec = s % 60;
        return [h, m, sec].map(function (n) {
            return String(n).padStart(2, '0');
        }).join(':');
    }

    function initSewaPS() {
        var cards = Array.prototype.slice.call(
            document.querySelectorAll('.sewa-unit-grid .sewa-unit-card')
        );
        if (!cards.length) return;

        var detailPanel = document.querySelector('.sewa-unit-detail');
        var detailNameEl = detailPanel ? detailPanel.querySelector('.sewa-detail-content h2') : null;
        var detailConsoleEl = detailPanel ? detailPanel.querySelector('.sewa-detail-console') : null;
        var detailRoomEl = detailPanel ? detailPanel.querySelector('.sewa-detail-room') : null;
        var detailStatusEl = detailPanel ? detailPanel.querySelector('.sewa-detail-status') : null;
        var detailStatusDotEl = detailStatusEl ? detailStatusEl.querySelector('.sewa-status-dot') : null;
        var detailStatusTextEl = detailStatusEl ? detailStatusEl.querySelector('span:last-child') : null;
        var detailTimeEl = detailPanel ? detailPanel.querySelector('.sewa-detail-time') : null;
        var detailActionBtn = detailPanel ? detailPanel.querySelector('.sewa-new-button') : null;

        var activeSummaryEl = document.querySelector('.sewa-summary .sewa-summary-value');

        var units = [];
        var selectedUnit = null;

        function updateActiveSummary() {
            if (!activeSummaryEl) return;
            var occupiedCount = units.filter(function (u) {
                return u.status === 'occupied';
            }).length;
            activeSummaryEl.textContent = String(occupiedCount);
        }

        function renderDetailPanel(unit) {
            if (!unit || !detailPanel) return;

            if (detailNameEl) detailNameEl.textContent = unit.name;
            if (detailConsoleEl) detailConsoleEl.textContent = unit.console;
            if (detailRoomEl) detailRoomEl.textContent = unit.room;

            if (detailStatusEl) {
                detailStatusEl.classList.remove('available', 'occupied');
                detailStatusEl.classList.add(unit.status);
            }
            if (detailStatusDotEl) {
                detailStatusDotEl.classList.remove('available', 'occupied');
                detailStatusDotEl.classList.add(unit.status);
            }
            if (detailStatusTextEl) {
                detailStatusTextEl.textContent = STATUS_LABEL[unit.status];
            }

            if (detailTimeEl) {
                if (unit.status === 'occupied') {
                    detailTimeEl.textContent = unit.timerEl ? unit.timerEl.textContent.trim() : '-';
                    detailTimeEl.classList.add('is-running');
                } else {
                    detailTimeEl.textContent = '-';
                    detailTimeEl.classList.remove('is-running');
                }
            }

            if (detailActionBtn) {
                if (unit.status === 'occupied') {
                    detailActionBtn.setAttribute('href', 'sewa-digunakan.html');
                    detailActionBtn.textContent = 'Lihat Detail Sewa';
                } else {
                    detailActionBtn.setAttribute('href', 'sewa-tersedia.html');
                    detailActionBtn.textContent = 'Proses Sewa Baru';
                }
            }
        }

        function selectUnit(unit) {
            if (!unit) return;
            if (selectedUnit && selectedUnit.card) {
                selectedUnit.card.classList.remove('selected');
            }
            selectedUnit = unit;
            unit.card.classList.add('selected');
            renderDetailPanel(unit);
        }

        function setCardToAvailable(unit) {
            unit.status = 'available';
            unit.done = true;

            unit.card.classList.remove('occupied');
            unit.card.classList.add('available');

            if (unit.statusEl) {
                unit.statusEl.classList.remove('occupied');
                unit.statusEl.classList.add('available');
            }
            if (unit.statusDotEl) {
                unit.statusDotEl.classList.remove('occupied');
                unit.statusDotEl.classList.add('available');
            }
            if (unit.statusTextEl) {
                unit.statusTextEl.textContent = STATUS_LABEL.available;
            }
            if (unit.timerEl) {
                unit.timerEl.textContent = '-';
            }
            if (unit.detailBtn) {
                unit.detailBtn.classList.remove('occupied');
                unit.detailBtn.classList.add('available');
                unit.detailBtn.setAttribute('href', 'sewa-tersedia.html');
            }

            updateActiveSummary();

            if (selectedUnit === unit) {
                renderDetailPanel(unit);
            }
        }

        cards.forEach(function (card) {
            var nameEl = card.querySelector('.sewa-unit-card-top h3');
            var consoleEl = card.querySelector('.sewa-unit-card-top p');
            var statusEl = card.querySelector('.sewa-unit-status');
            var statusDotEl = statusEl ? statusEl.querySelector('.sewa-status-dot') : null;
            var statusTextEl = statusEl ? statusEl.querySelector('span:last-child') : null;
            var timerEl = card.querySelector('.sewa-unit-timer') || card.querySelector('.sewa-unit-footer > span');
            var detailBtn = card.querySelector('.sewa-unit-detail-button');

            var status = card.classList.contains('occupied') ? 'occupied' : 'available';
            var seconds = status === 'occupied' && timerEl ? parseTime(timerEl.textContent) : null;

            var unit = {
                card: card,
                name: nameEl ? nameEl.textContent.trim() : '-',
                console: consoleEl ? consoleEl.textContent.trim() : '-',
                room: card.getAttribute('data-room') || 'Ruangan 1',
                status: status,
                statusEl: statusEl,
                statusDotEl: statusDotEl,
                statusTextEl: statusTextEl,
                timerEl: timerEl,
                detailBtn: detailBtn,
                endAt: seconds !== null ? Date.now() + seconds * 1000 : null,
                done: status !== 'occupied' || seconds === null || seconds <= 0
            };

            if (unit.status === 'available' && unit.timerEl) {
                unit.timerEl.textContent = '-';
            } else if (unit.status === 'occupied' && seconds !== null && unit.timerEl) {
                unit.timerEl.textContent = formatTime(seconds);
            }

            // Klik tombol Lihat Detail tidak boleh memicu pemilihan card
            if (detailBtn) {
                detailBtn.addEventListener('click', function (event) {
                    event.stopPropagation();
                });
            }

            // Klik seluruh area card memilih unit
            card.addEventListener('click', function () {
                selectUnit(unit);
            });

            units.push(unit);
        });

        // Sinkronkan jumlah Sewa Aktif
        updateActiveSummary();

        // Tandai unit default (sesuai teks awal di panel Unit Dipilih) tanpa mengubah tampilan awal secara paksa
        var defaultName = detailNameEl ? detailNameEl.textContent.trim() : '';
        var defaultUnit = units.find(function (u) {
            return u.name === defaultName;
        });
        if (defaultUnit) {
            selectedUnit = defaultUnit;
            defaultUnit.card.classList.add('selected');
            // Sinkronkan panel dengan status & timer aktual unit default
            renderDetailPanel(defaultUnit);
        }

        // Countdown real-time setiap 1 detik
        function tick() {
            var now = Date.now();
            var hasRunning = false;

            units.forEach(function (unit) {
                if (unit.done || unit.status !== 'occupied' || unit.endAt === null) {
                    return;
                }

                var remaining = Math.max(0, Math.ceil((unit.endAt - now) / 1000));

                if (unit.timerEl) {
                    unit.timerEl.textContent = formatTime(remaining);
                }

                if (selectedUnit === unit && detailTimeEl) {
                    detailTimeEl.textContent = formatTime(remaining);
                }

                if (remaining === 0) {
                    setCardToAvailable(unit);
                    return;
                }

                hasRunning = true;
            });

            if (!hasRunning) {
                clearInterval(intervalId);
            }
        }

        var intervalId = setInterval(tick, 1000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSewaPS);
    } else {
        initSewaPS();
    }
})();

