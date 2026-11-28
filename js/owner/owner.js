/* =========================================================
   IB GAMING - OWNER SHARED MOBILE JS
   - Auto data-label for Mobile Transaction Cards (<= 768px)
   - Escape & resize close safety for mobile sidebar
   - Zero impact on Desktop (> 768px)
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    initializeOwnerResponsiveTables();
    initializeOwnerSidebarSafety();
});

function initializeOwnerResponsiveTables() {
    const tables = document.querySelectorAll(".report-table");
    if (!tables.length) {
        return;
    }

    tables.forEach(function (table) {
        const headers = Array.from(table.querySelectorAll("thead th")).map(
            function (th) {
                return (th.textContent || "").replace(/\s+/g, " ").trim();
            }
        );

        if (!headers.length) {
            return;
        }

        table.classList.add("owner-responsive-table");

        const rows = table.querySelectorAll("tbody tr");
        rows.forEach(function (row) {
            const cells = row.querySelectorAll("td");
            cells.forEach(function (cell, index) {
                if (!cell.getAttribute("data-label") && headers[index]) {
                    cell.setAttribute("data-label", headers[index]);
                }
            });
        });
    });
}

function initializeOwnerSidebarSafety() {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");

    if (!sidebar || !overlay) {
        return;
    }

    function closeIfOpen() {
        if (sidebar.classList.contains("active")) {
            sidebar.classList.remove("active");
            overlay.classList.remove("active");
            document.body.classList.remove("no-scroll");
        }
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeIfOpen();
        }
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 992) {
            closeIfOpen();
        }
    });
}

