/* =========================================================
   VERIFIKASI BOOKING — Booking PS (IB Gaming Admin)
   - Filter tab status (Semua, Menunggu, Disetujui, Sedang di Booking, Terlambat, Ditolak, Selesai)
   - Pencarian real-time case-insensitive (ID Booking, Nama, Unit, Tanggal, Durasi, Status)
   - Kombinasi Filter + Search secara bersamaan
   - Penghitungan angka tab dinamis dari baris tabel HTML
   - Empty state "Data tidak ditemukan" jika hasil kosong
   - Tanpa localStorage, sessionStorage, cookie, atau penyimpanan browser
========================================================= */

(function () {
    'use strict';

    var STATUS_ALIASES = {
        menunggu: 'pending',
        'menunggu verifikasi': 'pending',
        pending: 'pending',
        disetujui: 'approved',
        approved: 'approved',
        'sedang di booking': 'active-booking',
        'active-booking': 'active-booking',
        terlambat: 'late',
        late: 'late',
        ditolak: 'rejected',
        rejected: 'rejected',
        selesai: 'finished',
        finished: 'finished'
    };

    /* Deteksi status baris dari data-status atau badge .booking-account-status */
    function detectRowStatus(row) {
        var explicit = (row.getAttribute('data-status') || '').trim().toLowerCase();
        if (STATUS_ALIASES[explicit]) {
            return STATUS_ALIASES[explicit];
        }

        var badge = row.querySelector('.booking-account-status');
        if (badge) {
            var knownClasses = ['pending', 'approved', 'active-booking', 'late', 'rejected', 'finished'];
            for (var i = 0; i < knownClasses.length; i++) {
                if (badge.classList.contains(knownClasses[i])) {
                    return knownClasses[i];
                }
            }

            var text = badge.textContent.trim().toLowerCase();
            if (STATUS_ALIASES[text]) {
                return STATUS_ALIASES[text];
            }
        }

        return '';
    }

    /* Deteksi key filter pada tombol tab */
    function detectButtonFilter(button) {
        var explicit = (button.getAttribute('data-filter') || '').trim().toLowerCase();
        if (explicit) return explicit;

        var knownClasses = ['pending', 'approved', 'active-booking', 'late', 'rejected', 'finished'];
        for (var i = 0; i < knownClasses.length; i++) {
            if (button.classList.contains(knownClasses[i])) {
                return knownClasses[i];
            }
        }

        return 'all';
    }

    /* Gabungkan teks kolom data (ID Booking, Nama, Unit, Tanggal, Durasi, Status) */
    function getRowSearchText(row) {
        var cells = Array.prototype.slice.call(row.querySelectorAll('td'));
        var parts = cells
            .filter(function (cell) {
                return !cell.querySelector('.booking-account-action');
            })
            .map(function (cell) {
                return cell.textContent.trim();
            });

        var unitAttr = row.getAttribute('data-unit');
        if (unitAttr) {
            parts.push(unitAttr.trim());
        }

        return parts.join(' ').toLowerCase();
    }

    /* Tandai hanya satu tab yang aktif */
    function setActiveFilter(filterButtons, activeFilter) {
        filterButtons.forEach(function (button) {
            var isActive = detectButtonFilter(button) === activeFilter;
            button.classList.toggle('active', isActive);
            button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
    }

    /* Filter baris berdasarkan status tab aktif */
    function filterBookings(row, activeFilter) {
        if (activeFilter === 'all') {
            return true;
        }
        var rowStatus = row.getAttribute('data-status') || detectRowStatus(row);
        return rowStatus === activeFilter;
    }

    /* Pencarian baris secara case-insensitive */
    function searchBookings(row, query) {
        if (!query) {
            return true;
        }
        return getRowSearchText(row).indexOf(query) !== -1;
    }

    /* Hitung jumlah data per status secara dinamis dari tabel HTML */
    function updateBookingCounts(rows, filterButtons) {
        var counts = {
            all: rows.length,
            pending: 0,
            approved: 0,
            'active-booking': 0,
            late: 0,
            rejected: 0,
            finished: 0
        };

        rows.forEach(function (row) {
            var status = row.getAttribute('data-status') || detectRowStatus(row);
            if (counts[status] !== undefined) {
                counts[status] += 1;
            }
        });

        filterButtons.forEach(function (button) {
            var filterKey = detectButtonFilter(button);
            var countEl = button.querySelector('.booking-account-filter-count');
            if (countEl && counts[filterKey] !== undefined) {
                countEl.textContent = String(counts[filterKey]);
            }
        });
    }

    /* Buat atau ambil baris empty state */
    function getOrCreateEmptyRow(tbody, colCount) {
        var existing = tbody.querySelector('.booking-account-empty-row');
        if (existing) return existing;

        var tr = document.createElement('tr');
        tr.className = 'booking-account-empty-row';
        tr.hidden = true;

        var td = document.createElement('td');
        td.colSpan = colCount;
        td.textContent = 'Data tidak ditemukan';

        tr.appendChild(td);
        tbody.appendChild(tr);
        return tr;
    }

    function initVerifikasiBooking() {
        var table = document.querySelector('.booking-account-table');
        var tbody = table ? table.querySelector('tbody') : null;
        var filterButtons = Array.prototype.slice.call(
            document.querySelectorAll('.booking-account-filter')
        );
        var searchInput = document.querySelector('.booking-account-search');

        if (!table || !tbody) return;

        var dataRows = Array.prototype.slice.call(tbody.querySelectorAll('tr')).filter(function (row) {
            return !row.classList.contains('booking-account-empty-row');
        });

        // Simpan status asli ke atribut data-status di tiap baris
        dataRows.forEach(function (row) {
            var status = detectRowStatus(row);
            if (status) {
                row.setAttribute('data-status', status);
            }
        });

        var colCount = table.querySelectorAll('thead th').length || 7;
        var emptyRow = getOrCreateEmptyRow(tbody, colCount);

        var activeFilter = 'all';
        var searchQuery = '';

        function renderBookings() {
            var normalizedQuery = searchQuery.trim().toLowerCase();
            var visibleCount = 0;

            dataRows.forEach(function (row) {
                var visible =
                    filterBookings(row, activeFilter) &&
                    searchBookings(row, normalizedQuery);

                row.hidden = !visible;
                if (visible) {
                    visibleCount += 1;
                }
            });

            emptyRow.hidden = visibleCount > 0;
        }

        // Inisialisasi jumlah tab & tampilan awal
        updateBookingCounts(dataRows, filterButtons);
        setActiveFilter(filterButtons, activeFilter);
        renderBookings();

        // Event klik pada tab filter
        filterButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                activeFilter = detectButtonFilter(button);
                setActiveFilter(filterButtons, activeFilter);
                renderBookings();
            });
        });

        // Event ketik / reset pada input search
        if (searchInput) {
            var handleSearch = function () {
                searchQuery = searchInput.value || '';
                renderBookings();
            };
            searchInput.addEventListener('input', handleSearch);
            searchInput.addEventListener('search', handleSearch);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initVerifikasiBooking);
    } else {
        initVerifikasiBooking();
    }
})();

