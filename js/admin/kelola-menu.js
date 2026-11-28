/* =========================================================
   KELOLA MENU F & B — IB Gaming Admin
   - Badge jumlah otomatis pada tab (Semua Menu, Makanan, Minuman)
   - Total Menu otomatis berdasarkan data tabel HTML
   - Sinkronisasi Tab Kategori + Dropdown Kategori
   - Pencarian realtime case-insensitive (Nama Menu, Kategori, Harga, Stok)
   - Pagination dinamis (10 menu per halaman) mengikuti hasil filter + search
   - Empty state "Data menu tidak ditemukan" jika hasil kosong
   - Tanpa localStorage, sessionStorage, cookie, atau penyimpanan browser
========================================================= */

(function () {
    'use strict';

    var ITEMS_PER_PAGE = 10;
    var ARROW_ICON_SRC = '../../assets/Icon/Arrow.svg';

    var CATEGORY_ALIASES = {
        makanan: 'makanan',
        food: 'makanan',
        minuman: 'minuman',
        drink: 'minuman'
    };

    /* Deteksi kategori baris dari data-category atau badge .menu-category */
    function detectRowCategory(row) {
        var explicit = (row.getAttribute('data-category') || '').trim().toLowerCase();
        if (CATEGORY_ALIASES[explicit]) {
            return CATEGORY_ALIASES[explicit];
        }

        var badge = row.querySelector('.menu-category');
        if (badge) {
            if (badge.classList.contains('category-food')) return 'makanan';
            if (badge.classList.contains('category-drink')) return 'minuman';

            var text = badge.textContent.trim().toLowerCase();
            if (CATEGORY_ALIASES[text]) {
                return CATEGORY_ALIASES[text];
            }
        }

        return '';
    }

    /* Gabungkan teks Nama Menu, Kategori, Harga (termasuk angka murni), dan Stok */
    function getRowSearchText(row) {
        var cells = Array.prototype.slice.call(row.querySelectorAll('td'));
        var parts = [];

        cells.forEach(function (cell, index) {
            // Lewati kolom No (index 0), Gambar (index 1), dan Aksi (.menu-action)
            if (index <= 1 || cell.querySelector('.menu-action')) {
                return;
            }
            var text = cell.textContent.trim();
            parts.push(text);

            if (/rp/i.test(text)) {
                var digitsOnly = text.replace(/[^\d]/g, '');
                if (digitsOnly) {
                    parts.push(digitsOnly);
                }
            }
        });

        return parts.join(' ').toLowerCase();
    }

    /* Filter baris berdasarkan kategori aktif */
    function filterMenus(rows, activeCategory) {
        if (activeCategory === 'semua') {
            return rows.slice();
        }
        return rows.filter(function (row) {
            var category = row.getAttribute('data-category') || detectRowCategory(row);
            return category === activeCategory;
        });
    }

    /* Pencarian menu secara realtime (case-insensitive) */
    function searchMenus(rows, query) {
        var normalized = (query || '').trim().toLowerCase();
        if (!normalized) {
            return rows;
        }
        return rows.filter(function (row) {
            return getRowSearchText(row).indexOf(normalized) !== -1;
        });
    }

    /* Hitung dan perbarui jumlah pada tab kategori & card Total Menu */
    function updateMenuCounts(allRows, tabs, totalNumberEl) {
        var counts = {
            semua: allRows.length,
            makanan: 0,
            minuman: 0
        };

        allRows.forEach(function (row) {
            var category = row.getAttribute('data-category') || detectRowCategory(row);
            if (counts[category] !== undefined) {
                counts[category] += 1;
            }
        });

        tabs.forEach(function (tab) {
            var key = (tab.getAttribute('data-filter') || 'semua').toLowerCase();
            var countEl = tab.querySelector('.kelola-menu-tab-count');
            if (countEl && counts[key] !== undefined) {
                countEl.textContent = String(counts[key]);
            }
        });

        if (totalNumberEl) {
            totalNumberEl.textContent = String(counts.semua);
        }
    }

    /* Buat atau ambil baris empty state */
    function getOrCreateEmptyRow(tbody, colCount) {
        var existing = tbody.querySelector('.kelola-menu-empty-row');
        if (existing) return existing;

        var tr = document.createElement('tr');
        tr.className = 'kelola-menu-empty-row';
        tr.hidden = true;

        var td = document.createElement('td');
        td.colSpan = colCount;
        td.textContent = 'Data menu tidak ditemukan';

        tr.appendChild(td);
        tbody.appendChild(tr);
        return tr;
    }

    /* Buat tombol panah pagination (< atau >) */
    function createArrowButton(direction, disabled, onClick) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pagination-button ' + (direction === 'prev' ? 'pagination-prev' : 'pagination-next');
        btn.disabled = disabled;
        btn.setAttribute(
            'aria-label',
            direction === 'prev' ? 'Halaman sebelumnya' : 'Halaman berikutnya'
        );

        var img = document.createElement('img');
        img.src = ARROW_ICON_SRC;
        img.alt = '';
        img.setAttribute('aria-hidden', 'true');

        btn.appendChild(img);
        if (!disabled) {
            btn.addEventListener('click', onClick);
        }
        return btn;
    }

    /* Render pagination dinamis (10 menu per halaman) */
    function renderPagination(paginationEl, currentPage, totalPages, totalItems, goToPage) {
        if (!paginationEl) return;

        paginationEl.innerHTML = '';

        if (totalItems === 0) {
            paginationEl.hidden = true;
            return;
        }

        paginationEl.hidden = false;

        paginationEl.appendChild(
            createArrowButton('prev', currentPage <= 1, function () {
                goToPage(currentPage - 1);
            })
        );

        for (var page = 1; page <= totalPages; page++) {
            (function (pageNumber) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'pagination-button pagination-number';
                btn.textContent = String(pageNumber);

                if (pageNumber === currentPage) {
                    btn.classList.add('active');
                    btn.setAttribute('aria-current', 'page');
                }

                btn.addEventListener('click', function () {
                    goToPage(pageNumber);
                });

                paginationEl.appendChild(btn);
            })(page);
        }

        paginationEl.appendChild(
            createArrowButton('next', currentPage >= totalPages, function () {
                goToPage(currentPage + 1);
            })
        );
    }

    function initializeMenu() {
        var table = document.querySelector('.kelola-menu-table');
        var tbody = table ? table.querySelector('tbody') : null;
        var tabs = Array.prototype.slice.call(document.querySelectorAll('.kelola-menu-tab'));
        var categorySelect = document.querySelector('.menu-category-select');
        var searchInput = document.querySelector('.kelola-menu-search');
        var totalNumberEl = document.querySelector('.kelola-menu-total-text strong');
        var paginationEl = document.querySelector('.kelola-menu-pagination');

        if (!table || !tbody) return;

        var allRows = Array.prototype.slice.call(tbody.querySelectorAll('tr')).filter(function (row) {
            return !row.classList.contains('kelola-menu-empty-row');
        });

        // Simpan kategori asli ke atribut data-category
        allRows.forEach(function (row) {
            var category = detectRowCategory(row);
            if (category) {
                row.setAttribute('data-category', category);
            }
        });

        var colCount = table.querySelectorAll('thead th').length || 7;
        var emptyRow = getOrCreateEmptyRow(tbody, colCount);

        var activeCategory = 'semua';
        var searchQuery = '';
        var currentPage = 1;

        function setActiveCategory(category) {
            activeCategory = category || 'semua';
            currentPage = 1;

            tabs.forEach(function (tab) {
                var isActive = (tab.getAttribute('data-filter') || 'semua').toLowerCase() === activeCategory;
                tab.classList.toggle('active', isActive);
                tab.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            });

            if (categorySelect && categorySelect.value !== activeCategory) {
                categorySelect.value = activeCategory;
            }

            renderMenus();
        }

        function goToPage(page) {
            currentPage = page;
            renderMenus();
        }

        function renderMenus() {
            var filtered = searchMenus(filterMenus(allRows, activeCategory), searchQuery);
            var totalItems = filtered.length;
            var totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

            if (currentPage < 1) currentPage = 1;
            if (currentPage > totalPages) currentPage = totalPages;

            allRows.forEach(function (row) {
                row.hidden = true;
            });

            var startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
            var endIndex = startIndex + ITEMS_PER_PAGE;

            for (var i = startIndex; i < endIndex && i < totalItems; i++) {
                filtered[i].hidden = false;
            }

            emptyRow.hidden = totalItems > 0;
            renderPagination(paginationEl, currentPage, totalPages, totalItems, goToPage);
        }

        // Inisialisasi jumlah & tampilan awal
        updateMenuCounts(allRows, tabs, totalNumberEl);
        setActiveCategory(activeCategory);

        // Event klik tab kategori
        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                var nextCategory = (tab.getAttribute('data-filter') || 'semua').toLowerCase();
                setActiveCategory(nextCategory);
            });
        });

        // Event ubah dropdown kategori (tersinkron dengan tab)
        if (categorySelect) {
            categorySelect.addEventListener('change', function () {
                setActiveCategory(categorySelect.value.toLowerCase());
            });
        }

        // Event search realtime
        if (searchInput) {
            var handleSearch = function () {
                searchQuery = searchInput.value || '';
                currentPage = 1;
                renderMenus();
            };
            searchInput.addEventListener('input', handleSearch);
            searchInput.addEventListener('search', handleSearch);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeMenu);
    } else {
        initializeMenu();
    }
})();

