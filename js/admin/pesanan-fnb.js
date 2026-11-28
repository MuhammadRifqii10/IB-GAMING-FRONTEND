/* =========================================================
   PESANAN F & B — IB Gaming Admin
   - Badge jumlah otomatis pada setiap tab
   - Filter tab status (Semua Pesanan, Baru, Diproses, Selesai)
   - Pencarian realtime case-insensitive (ID, Tanggal, Waktu, Pelanggan, Unit, Total, Status)
   - Kombinasi Filter + Search + Pagination (10 baris per halaman)
   - Empty state "Data tidak ditemukan" jika hasil kosong
   - Tanpa localStorage, sessionStorage, cookie, atau penyimpanan browser
========================================================= */

(function () {
    'use strict';

    var ITEMS_PER_PAGE = 10;
    var ARROW_ICON_SRC = '../../assets/Icon/Arrow.svg';

    var STATUS_ALIASES = {
        baru: 'baru',
        diproses: 'diproses',
        selesai: 'selesai'
    };

    /* Deteksi status pesanan dari data-status atau badge .pesanan-status */
    function detectRowStatus(row) {
        var explicit = (row.getAttribute('data-status') || '').trim().toLowerCase();
        if (STATUS_ALIASES[explicit]) {
            return STATUS_ALIASES[explicit];
        }

        var badge = row.querySelector('.pesanan-status');
        if (badge) {
            if (badge.classList.contains('status-baru')) return 'baru';
            if (badge.classList.contains('status-diproses')) return 'diproses';
            if (badge.classList.contains('status-selesai')) return 'selesai';

            var text = badge.textContent.trim().toLowerCase();
            if (STATUS_ALIASES[text]) {
                return STATUS_ALIASES[text];
            }
        }

        return '';
    }

    /* Gabungkan seluruh teks kolom data + versi angka murni untuk total (misal 62000) */
    function getRowSearchText(row) {
        var cells = Array.prototype.slice.call(row.querySelectorAll('td'));
        var parts = [];

        cells.forEach(function (cell) {
            if (cell.querySelector('.pesanan-detail-button')) {
                return;
            }
            var text = cell.textContent.trim();
            parts.push(text);

            // Jika kolom mengandung format rupiah seperti "Rp 62.000", sertakan "62000"
            if (/rp/i.test(text)) {
                var digitsOnly = text.replace(/[^\d]/g, '');
                if (digitsOnly) {
                    parts.push(digitsOnly);
                }
            }
        });

        return parts.join(' ').toLowerCase();
    }

    /* Filter baris berdasarkan tab status aktif */
    function filterOrders(rows, activeFilter) {
        if (activeFilter === 'all') {
            return rows.slice();
        }
        return rows.filter(function (row) {
            var status = row.getAttribute('data-status') || detectRowStatus(row);
            return status === activeFilter;
        });
    }

    /* Filter baris berdasarkan kata kunci pencarian (case-insensitive) */
    function searchOrders(rows, query) {
        var normalized = (query || '').trim().toLowerCase();
        if (!normalized) {
            return rows;
        }
        return rows.filter(function (row) {
            return getRowSearchText(row).indexOf(normalized) !== -1;
        });
    }

    /* Hitung dan tampilkan jumlah pesanan pada setiap tab */
    function updateOrderCounts(allRows, tabs) {
        var counts = {
            all: allRows.length,
            baru: 0,
            diproses: 0,
            selesai: 0
        };

        allRows.forEach(function (row) {
            var status = row.getAttribute('data-status') || detectRowStatus(row);
            if (counts[status] !== undefined) {
                counts[status] += 1;
            }
        });

        tabs.forEach(function (tab) {
            var filterKey = (tab.getAttribute('data-filter') || 'all').toLowerCase();
            var countEl = tab.querySelector('.pesanan-tab-count');
            if (countEl && counts[filterKey] !== undefined) {
                countEl.textContent = String(counts[filterKey]);
            }
        });
    }

    /* Tandai hanya satu tab yang aktif */
    function setActiveTab(tabs, activeFilter) {
        tabs.forEach(function (tab) {
            var isActive = (tab.getAttribute('data-filter') || 'all').toLowerCase() === activeFilter;
            tab.classList.toggle('active', isActive);
            if (isActive) {
                tab.setAttribute('aria-current', 'page');
            } else {
                tab.removeAttribute('aria-current');
            }
        });
    }

    /* Buat atau ambil baris empty state */
    function getOrCreateEmptyRow(tbody, colCount) {
        var existing = tbody.querySelector('.pesanan-fnb-empty-row');
        if (existing) return existing;

        var tr = document.createElement('tr');
        tr.className = 'pesanan-fnb-empty-row';
        tr.hidden = true;

        var td = document.createElement('td');
        td.colSpan = colCount;
        td.textContent = 'Data tidak ditemukan';

        tr.appendChild(td);
        tbody.appendChild(tr);
        return tr;
    }

    /* Buat tombol panah pagination (< atau >) */
    function createArrowButton(direction, disabled, onClick) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pesanan-pagination-button';
        btn.disabled = disabled;
        btn.setAttribute(
            'aria-label',
            direction === 'prev' ? 'Halaman sebelumnya' : 'Halaman berikutnya'
        );

        var img = document.createElement('img');
        img.src = ARROW_ICON_SRC;
        img.alt = '';
        img.className =
            'pesanan-pagination-arrow ' +
            (direction === 'prev' ? 'pagination-arrow-left' : 'pagination-arrow-right');
        img.setAttribute('aria-hidden', 'true');

        btn.appendChild(img);
        if (!disabled) {
            btn.addEventListener('click', onClick);
        }
        return btn;
    }

    /* Render tombol pagination dinamis (< 1 2 ... >) */
    function renderPagination(paginationEl, currentPage, totalPages, totalItems, goToPage) {
        if (!paginationEl) return;

        paginationEl.innerHTML = '';

        if (totalItems === 0) {
            paginationEl.hidden = true;
            return;
        }

        paginationEl.hidden = false;

        // Tombol Previous (<)
        paginationEl.appendChild(
            createArrowButton('prev', currentPage <= 1, function () {
                goToPage(currentPage - 1);
            })
        );

        // Tombol nomor halaman (1 .. totalPages)
        for (var page = 1; page <= totalPages; page++) {
            (function (pageNumber) {
                var pageBtn = document.createElement('button');
                pageBtn.type = 'button';
                pageBtn.className = 'pesanan-pagination-button';
                pageBtn.textContent = String(pageNumber);

                if (pageNumber === currentPage) {
                    pageBtn.classList.add('active');
                    pageBtn.setAttribute('aria-current', 'page');
                }

                pageBtn.addEventListener('click', function () {
                    goToPage(pageNumber);
                });

                paginationEl.appendChild(pageBtn);
            })(page);
        }

        // Tombol Next (>)
        paginationEl.appendChild(
            createArrowButton('next', currentPage >= totalPages, function () {
                goToPage(currentPage + 1);
            })
        );
    }

    function initializeFnbOrders() {
        var table = document.querySelector('.pesanan-fnb-table');
        var tbody = table ? table.querySelector('tbody') : null;
        var tabs = Array.prototype.slice.call(document.querySelectorAll('.pesanan-fnb-tab'));
        var searchInput = document.querySelector('.pesanan-fnb-search');
        var paginationEl = document.querySelector('.pesanan-fnb-pagination');

        if (!table || !tbody) return;

        var allRows = Array.prototype.slice.call(tbody.querySelectorAll('tr')).filter(function (row) {
            return !row.classList.contains('pesanan-fnb-empty-row');
        });

        // Simpan status asli ke atribut data-status
        allRows.forEach(function (row) {
            var status = detectRowStatus(row);
            if (status) {
                row.setAttribute('data-status', status);
            }
        });

        var colCount = table.querySelectorAll('thead th').length || 8;
        var emptyRow = getOrCreateEmptyRow(tbody, colCount);

        var activeFilter = 'all';
        var searchQuery = '';
        var currentPage = 1;

        function goToPage(page) {
            currentPage = page;
            renderOrders();
        }

        function renderOrders() {
            // 1. Filter status -> 2. Search
            var filtered = searchOrders(filterOrders(allRows, activeFilter), searchQuery);
            var totalItems = filtered.length;
            var totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

            if (currentPage < 1) currentPage = 1;
            if (currentPage > totalPages) currentPage = totalPages;

            // Sembunyikan semua baris data terlebih dahulu
            allRows.forEach(function (row) {
                row.hidden = true;
            });

            // Tampilkan maksimal 10 data untuk halaman aktif
            var startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
            var endIndex = startIndex + ITEMS_PER_PAGE;

            for (var i = startIndex; i < endIndex && i < totalItems; i++) {
                filtered[i].hidden = false;
            }

            // Empty state
            emptyRow.hidden = totalItems > 0;

            // Update pagination
            renderPagination(paginationEl, currentPage, totalPages, totalItems, goToPage);
        }

        // Inisialisasi jumlah tab & tampilan awal
        updateOrderCounts(allRows, tabs);
        setActiveTab(tabs, activeFilter);
        renderOrders();

        // Event klik tab
        tabs.forEach(function (tab) {
            tab.addEventListener('click', function (event) {
                event.preventDefault();
                activeFilter = (tab.getAttribute('data-filter') || 'all').toLowerCase();
                currentPage = 1;
                setActiveTab(tabs, activeFilter);
                renderOrders();
            });
        });

        // Event search realtime
        if (searchInput) {
            var handleSearch = function () {
                searchQuery = searchInput.value || '';
                currentPage = 1;
                renderOrders();
            };
            searchInput.addEventListener('input', handleSearch);
            searchInput.addEventListener('search', handleSearch);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeFnbOrders);
    } else {
        initializeFnbOrders();
    }
})();

