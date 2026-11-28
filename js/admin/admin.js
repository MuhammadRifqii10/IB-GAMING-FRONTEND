/* =========================================================
   IB GAMING - ADMIN SHARED MOBILE JS
   - Off-Canvas Sidebar Drawer (<= 768px)
   - Overlay & Escape handling
   - Auto data-label for Mobile Table Card Layout
   - Zero impact on Desktop (> 768px)
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    initializeAdminMobileSidebar();
    initializeAdminResponsiveTables();
});

function initializeAdminMobileSidebar() {
    const sidebar = document.querySelector(".admin-sidebar");
    const headerContainer =
        document.querySelector(".admin-header-left") ||
        document.querySelector(".admin-header");

    if (!sidebar || !headerContainer) {
        return;
    }

    /* 1. Inject Hamburger Button inside header */
    let menuButton = headerContainer.querySelector(".admin-mobile-menu-btn");
    if (!menuButton) {
        menuButton = document.createElement("button");
        menuButton.type = "button";
        menuButton.className = "admin-mobile-menu-btn";
        menuButton.setAttribute("aria-label", "Buka menu navigasi");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.innerHTML =
            '<span class="admin-hamburger-bar"></span>' +
            '<span class="admin-hamburger-bar"></span>' +
            '<span class="admin-hamburger-bar"></span>';
        headerContainer.insertBefore(menuButton, headerContainer.firstChild);
    }

    /* 2. Inject Close Button inside .admin-logo-wrapper */
    const logoWrapper = sidebar.querySelector(".admin-logo-wrapper");
    let closeButton = sidebar.querySelector(".admin-sidebar-close");
    if (logoWrapper && !closeButton) {
        closeButton = document.createElement("button");
        closeButton.type = "button";
        closeButton.className = "admin-sidebar-close";
        closeButton.setAttribute("aria-label", "Tutup menu navigasi");
        closeButton.innerHTML = "&times;";
        logoWrapper.appendChild(closeButton);
    }

    /* 3. Inject Overlay */
    let overlay = document.querySelector(".sidebar-overlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "sidebar-overlay";
        overlay.setAttribute("aria-hidden", "true");
        document.body.appendChild(overlay);
    }

    function openSidebar() {
        sidebar.classList.add("is-open");
        overlay.classList.add("is-open");
        document.body.classList.add("mobile-drawer-open");
        menuButton.setAttribute("aria-expanded", "true");
    }

    function closeSidebar() {
        sidebar.classList.remove("is-open");
        overlay.classList.remove("is-open");
        document.body.classList.remove("mobile-drawer-open");
        menuButton.setAttribute("aria-expanded", "false");
    }

    menuButton.addEventListener("click", function () {
        if (sidebar.classList.contains("is-open")) {
            closeSidebar();
        } else {
            openSidebar();
        }
    });

    if (closeButton) {
        closeButton.addEventListener("click", closeSidebar);
    }

    overlay.addEventListener("click", closeSidebar);

    sidebar.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
            closeSidebar();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
            closeSidebar();
        }
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 768 && sidebar.classList.contains("is-open")) {
            closeSidebar();
        }
    });
}

function initializeAdminResponsiveTables() {
    const tables = document.querySelectorAll(".admin-content table");
    if (!tables.length) {
        return;
    }

    function applyTableLabels(table) {
        const headers = Array.from(table.querySelectorAll("thead th")).map(
            function (th) {
                return (th.textContent || "").replace(/\s+/g, " ").trim();
            }
        );

        if (!headers.length) {
            return;
        }

        const rows = table.querySelectorAll("tbody tr");
        rows.forEach(function (row) {
            const cells = row.querySelectorAll("td");
            if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
                row.classList.add("mobile-table-empty-row");
                return;
            }
            cells.forEach(function (cell, index) {
                if (!cell.getAttribute("data-label") && headers[index]) {
                    cell.setAttribute("data-label", headers[index]);
                }
            });
        });
    }

    tables.forEach(function (table) {
        table.classList.add("admin-responsive-table");
        applyTableLabels(table);

        const tbody = table.querySelector("tbody");
        if (tbody && typeof MutationObserver !== "undefined") {
            const observer = new MutationObserver(function () {
                applyTableLabels(table);
            });
            observer.observe(tbody, { childList: true });
        }
    });
}
