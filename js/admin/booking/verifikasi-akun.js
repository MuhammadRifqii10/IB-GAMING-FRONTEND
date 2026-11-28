/* =========================================================
   VERIFIKASI AKUN — Booking PS (IB Gaming Admin)
   - Filter tab status (Semua, Menunggu Verifikasi, Terverifikasi, Ditolak)
   - Pencarian real-time case-insensitive (ID, Nama, Email, Telpon, Tanggal, Status)
   - Filter + Search bekerja bersamaan
   - Penghitungan angka tab dinamis dari baris tabel HTML
   - Tanpa localStorage, sessionStorage, cookie, atau penyimpanan browser
========================================================= */

(function () {
    'use strict';

    var STATUS_ALIASES = {
        menunggu: 'pending',
        pending: 'pending',
        terverifikasi: 'verified',
        verified: 'verified',
        ditolak: 'rejected',
        rejected: 'rejected'
    };

    /* Deteksi status baris dari data-status atau badge .booking-account-status */
    function detectRowStatus(row) {
        var explicit = (row.getAttribute('data-status') || '').trim().toLowerCase();
        if (STATUS_ALIASES[explicit]) {
            return STATUS_ALIASES[explicit];
        }

        var badge = row.querySelector('.booking-account-status');
        if (badge) {
            if (badge.classList.contains('pending')) return 'pending';
            if (badge.classList.contains('verified')) return 'verified';
            if (badge.classList.contains('rejected')) return 'rejected';

            var text = badge.textContent.trim().toLowerCase();
            if (STATUS_ALIASES[text]) {
                return STATUS_ALIASES[text];
            }
        }

        return '';
    }

    /* Deteksi jenis filter dari atribut data-filter atau class tombol */
    function detectButtonFilter(button) {
        var explicit = (button.getAttribute('data-filter') || '').trim().toLowerCase();
        if (explicit) return explicit;
        if (button.classList.contains('pending')) return 'pending';
        if (button.classList.contains('verified')) return 'verified';
        if (button.classList.contains('rejected')) return 'rejected';
        return 'all';
    }

    /* Gabungkan seluruh teks kolom data (ID, Nama, Email, Telpon, Tanggal, Status) */
    function getRowSearchText(row) {
        var cells = Array.prototype.slice.call(row.querySelectorAll('td'));
        return cells
            .filter(function (cell) {
                return !cell.querySelector('.booking-account-action');
            })
            .map(function (cell) {
                return cell.textContent.trim();
            })
            .join(' ')
            .toLowerCase();
    }

    /* Perbarui angka jumlah data pada setiap tab filter berdasarkan isi tabel */
    function updateStatusCounts(rows, filterButtons) {
        var counts = {
            all: rows.length,
            pending: 0,
            verified: 0,
            rejected: 0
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

    /* Tandai tab aktif secara visual dan aksesibilitas */
    function setActiveTab(filterButtons, activeFilter) {
        filterButtons.forEach(function (button) {
            var isActive = detectButtonFilter(button) === activeFilter;
            button.classList.toggle('active', isActive);
            button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
    }

    /* Cek apakah baris cocok dengan tab status aktif */
    function filterTable(row, activeFilter) {
        if (activeFilter === 'all') {
            return true;
        }
        var rowStatus = row.getAttribute('data-status') || detectRowStatus(row);
        return rowStatus === activeFilter;
    }

    /* Cek apakah baris cocok dengan kata kunci pencarian (case-insensitive) */
    function searchTable(row, query) {
        if (!query) {
            return true;
        }
        return getRowSearchText(row).indexOf(query) !== -1;
    }

    /* Siapkan baris pesan kosong jika tidak ada data yang cocok */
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

    function initVerifikasiAkun() {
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

        // Simpan status asli ke atribut data-status pada setiap baris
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

        function updateTable() {
            var normalizedQuery = searchQuery.trim().toLowerCase();
            var visibleCount = 0;

            dataRows.forEach(function (row) {
                var visible =
                    filterTable(row, activeFilter) &&
                    searchTable(row, normalizedQuery);

                row.hidden = !visible;
                if (visible) {
                    visibleCount += 1;
                }
            });

            emptyRow.hidden = visibleCount > 0;
        }

        // Hitung jumlah tab dinamis dari tabel HTML
        updateStatusCounts(dataRows, filterButtons);
        setActiveTab(filterButtons, activeFilter);
        updateTable();

        // Event klik pada tab filter
        filterButtons.forEach(function (button) {
            button.addEventListener('click', function () {
                activeFilter = detectButtonFilter(button);
                setActiveTab(filterButtons, activeFilter);
                updateTable();
            });
        });

        // Event ketik / reset pada search input
        if (searchInput) {
            var handleSearch = function () {
                searchQuery = searchInput.value || '';
                updateTable();
            };
            searchInput.addEventListener('input', handleSearch);
            searchInput.addEventListener('search', handleSearch);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initVerifikasiAkun);
    } else {
        initVerifikasiAkun();
    }
})();

