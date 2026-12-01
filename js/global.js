/* ============================================
   IB GAMING - GLOBAL JAVASCRIPT
============================================ */


/**
 * ============================================
 * HELPER
 * ============================================
 */

/**
 * Helper untuk mengambil element berdasarkan ID
 */
function getElement(id) {
    return document.getElementById(id);
}


/**
 * Helper untuk mengambil banyak element
 */
function getElements(selector) {
    return document.querySelectorAll(selector);
}


/**
 * Redirect ke halaman tertentu
 */
function goToPage(page) {
    window.location.href = page;
}


/**
 * Menyimpan data ke localStorage
 */
function saveToStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}


/**
 * Mengambil data dari localStorage
 */
function getFromStorage(key) {
    const data = localStorage.getItem(key);

    if (!data) {
        return null;
    }

    try {
        return JSON.parse(data);
    } catch (error) {
        return data;
    }
}


/**
 * Menghapus data dari localStorage
 */
function removeFromStorage(key) {
    localStorage.removeItem(key);
}


/**
 * Menampilkan pesan sederhana
 */
function showMessage(message) {
    alert(message);
}


/**
 * ============================================
 * CEK STATUS LOGIN
 * ============================================
 */

function isUserLoggedIn() {
    return getFromStorage("ibGamingUser") !== null;
}


/**
 * ============================================
 * PATH HELPER
 * ============================================
 */

/**
 * Mendapatkan lokasi halaman saat ini
 */
function getPagePath() {
    return window.location.pathname
        .replace(/\\/g, "/");
}


/**
 * Mendapatkan path assets
 */
function getAssetPath(asset) {

    const path = getPagePath();

    // pages/user/fnb/ or pages/user/booking/
    if (path.includes("/pages/user/fnb/") || path.includes("/pages/user/booking/")) {
        return "../../../assets/" + asset;
    }

    // pages/user/
    if (path.includes("/pages/user/")) {
        return "../../assets/" + asset;
    }

    // pages/auth/
    if (path.includes("/pages/auth/")) {
        return "../../assets/" + asset;
    }

    // index.html
    return "assets/" + asset;
}


/**
 * Path ke login
 */
function getLoginPath() {

    const path = getPagePath();

    // pages/user/fnb/
    if (path.includes("/pages/user/fnb/")) {
        return "../../auth/login.html";
    }

    // pages/user/
    if (path.includes("/pages/user/")) {
        return "../auth/login.html";
    }

    // index.html
    return "pages/auth/login.html";
}


/**
 * Path ke booking
 */
function getBookingPath() {

    const path = getPagePath();

    // pages/user/fnb/
    if (path.includes("/pages/user/fnb/")) {
        return "../booking-form.html";
    }

    // pages/user/
    if (path.includes("/pages/user/")) {
        return "booking-form.html";
    }

    return "pages/user/booking-form.html";
}


/**
 * ============================================
 * HEADER LOGIN / GUEST
 * ============================================
 */

function initializeHeader() {

    const authContainer =
        getElement("authActionButtons");

    if (!authContainer) {
        return;
    }

    if (isUserLoggedIn()) {
        renderLoggedInHeader(authContainer);
    } else {
        renderGuestHeader(authContainer);
    }
}


/**
 * ============================================
 * HEADER - GUEST
 * ============================================
 */

function renderGuestHeader(container) {

    container.innerHTML = `
        <a
            class="vector-wrapper"
            href="${getCartPath()}"
            aria-label="Keranjang pesanan">

            <img
                class="vector"
                src="${getAssetPath("Icon/Keranjang.svg")}"
                alt=""
                aria-hidden="true">

        </a>

        <a
            class="link-login-staff"
            href="${getLoginPath()}">

            <div class="group">

                <img
                    class="login-user-icon"
                    src="${getAssetPath("Icon/User.svg")}"
                    alt=""
                    aria-hidden="true">

                <span class="text-wrapper-2">
                    Masuk
                </span>

            </div>

        </a>
    `;
}


/**
 * ============================================
 * HEADER - LOGIN
 * ============================================
 */

function renderLoggedInHeader(container) {

    const user = getFromStorage("ibGamingUser") || {};

    const username = user.username || "User";
    const email = user.email || "";

    container.innerHTML = `
        <a
            class="vector-wrapper"
            href="${getCartPath()}"
            aria-label="Keranjang pesanan">

            <img
                class="vector"
                src="${getAssetPath("Icon/Keranjang.svg")}"
                alt=""
                aria-hidden="true">

        </a>

        <a
            class="vector-wrapper"
            href="${getNotificationPath()}"
            aria-label="Notifikasi">

            <img
                class="vector-2"
                src="${getAssetPath("Icon/Notif.svg")}"
                alt=""
                aria-hidden="true">

        </a>

        <div class="profile-menu">

            <button
                type="button"
                class="profile-button"
                id="profileButton"
                aria-expanded="false"
                aria-haspopup="true"
                aria-label="Buka menu profil">

                <img
                    class="profile-image"
                    src="${getAssetPath("Images/Elon.jpg")}"
                    alt="${username}">

                <span class="profile-name">
                    ${username}
                </span>

                <img
                    class="profile-arrow"
                    src="${getAssetPath("Icon/Arrow.svg")}"
                    alt=""
                    aria-hidden="true">

            </button>


            <div
                class="profile-dropdown"
                id="profileDropdown"
                role="menu">

                <div class="profile-dropdown-header">

                    <img
                        class="dropdown-profile-image"
                        src="${getAssetPath("Images/Elon.jpg")}"
                        alt="${username}">

                    <div class="dropdown-profile-info">

                        <span class="dropdown-profile-name">
                            ${username}
                        </span>

                        <span class="dropdown-profile-email">
                            ${user.username || ""}
                        </span>

                    </div>

                </div>


                <div class="dropdown-divider"></div>


                <a
                    href="${getProfilePath()}"
                    class="dropdown-item"
                    role="menuitem">

                    <span class="dropdown-item-icon">

                        <img
                            src="${getAssetPath("Icon/User-gold.svg")}"
                            alt="">

                    </span>

                    <span>Profile Saya</span>

                </a>


                <a
                    href="${getLogoutPath()}"
                    class="dropdown-item logout-button"
                    role="menuitem">

                    <span class="dropdown-item-icon">

                        <img
                            src="${getAssetPath("Icon/Logout.svg")}"
                            alt="">

                    </span>

                    <span>Logout</span>

                </a>

            </div>

        </div>
    `;

    initializeProfileDropdown();
    initializeLogout();
}


/**
 * ============================================
 * PROFILE DROPDOWN
 * ============================================
 */

function initializeProfileDropdown() {

    const profileButton =
        getElement("profileButton");

    const profileDropdown =
        getElement("profileDropdown");

    if (!profileButton || !profileDropdown) {
        return;
    }


    profileButton.addEventListener("click", function (event) {

        event.stopPropagation();

        const isOpen =
            profileButton.getAttribute("aria-expanded") === "true";

        profileButton.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );

        profileDropdown.classList.toggle(
            "show",
            !isOpen
        );

    });


    document.addEventListener("click", function (event) {

        if (
            !profileDropdown.contains(event.target) &&
            !profileButton.contains(event.target)
        ) {

            profileButton.setAttribute(
                "aria-expanded",
                "false"
            );

            profileDropdown.classList.remove("show");

        }

    });
}


/**
 * ============================================
 * PATH - CART
 * ============================================
 */

function getCartPath() {

    const path = getPagePath();

    // pages/user/fnb/
    if (path.includes("/pages/user/fnb/")) {
        return "../cart.html";
    }

    // pages/user/
    if (path.includes("/pages/user/")) {
        return "cart.html";
    }

    return "pages/user/cart.html";
}


/**
 * ============================================
 * PATH - NOTIFICATION
 * ============================================
 */

function getNotificationPath() {

    const path = getPagePath();

    // pages/user/fnb/
    if (path.includes("/pages/user/fnb/")) {
        return "../notification.html?from=fnb";
    }

    // pages/user/
    if (path.includes("/pages/user/")) {
        return "notification.html?from=home";
    }

    return "pages/user/notification.html?from=index";
}


/**
 * ============================================
 * PATH - PROFILE
 * ============================================
 */

function getProfilePath() {

    const path = getPagePath();

    // pages/user/fnb/
    if (path.includes("/pages/user/fnb/")) {
        return "../profile.html";
    }

    // pages/user/
    if (path.includes("/pages/user/")) {
        return "profile.html";
    }

    return "pages/user/profile.html";
}


/**
 * ============================================
 * PATH - LOGOUT
 * ============================================
 */

function getLogoutPath() {

    const path = getPagePath();

    // pages/user/fnb/
    if (path.includes("/pages/user/fnb/")) {
        return "/pages/index.html";
    }

    // pages/user/
    if (path.includes("/pages/user/")) {
        return "/pages/index.html";
    }

    // index.html
    return "/pages/index.html";
}


/**
 * ============================================
 * BOOKING PS - WAJIB LOGIN
 * ============================================
 */

function initializeBookingProtection() {

    const bookingLinks =
        document.querySelectorAll(
            'a[href*="booking-form.html"]'
        );

    bookingLinks.forEach(function (link) {

        link.addEventListener("click", function (event) {

            if (!isUserLoggedIn()) {

                event.preventDefault();

                goToPage(getLoginPath());
            }

        });

    });
}


/**
 * ============================================
 * USER MOBILE NAVIGATION DRAWER (<= 768px)
 * ============================================
 */

function initializeUserMobileNav() {

    const header =
        document.querySelector(".dashboard-pelanggan .header");

    const desktopNav =
        document.querySelector(".dashboard-pelanggan .main-navigation-menu");

    if (!header || !desktopNav) {
        return;
    }

    if (header.querySelector(".mobile-menu-toggle")) {
        return;
    }

    const toggleButton = document.createElement("button");
    toggleButton.type = "button";
    toggleButton.className = "mobile-menu-toggle";
    toggleButton.setAttribute("aria-label", "Buka menu navigasi");
    toggleButton.setAttribute("aria-expanded", "false");
    toggleButton.innerHTML =
        '<span class="mobile-menu-bar"></span>' +
        '<span class="mobile-menu-bar"></span>' +
        '<span class="mobile-menu-bar"></span>';

    header.insertBefore(toggleButton, header.firstChild);

    const overlay = document.createElement("div");
    overlay.className = "mobile-nav-overlay";
    overlay.setAttribute("aria-hidden", "true");

    const drawer = document.createElement("aside");
    drawer.className = "mobile-nav-drawer";
    drawer.setAttribute("aria-label", "Menu navigasi mobile");

    const brandLogoEl = header.querySelector(".brand-logo");
    const brandImg = brandLogoEl ? brandLogoEl.querySelector("img") : null;
    const brandHref = brandLogoEl ? brandLogoEl.getAttribute("href") || "#" : "#";

    const drawerHeader = document.createElement("div");
    drawerHeader.className = "mobile-nav-drawer-header";

    const drawerBrand = document.createElement("a");
    drawerBrand.className = "mobile-nav-brand";
    drawerBrand.href = brandHref;
    drawerBrand.innerHTML =
        (brandImg
            ? '<img src="' + brandImg.getAttribute("src") + '" alt="IB Gaming">'
            : "") +
        '<div class="mobile-nav-brand-text">' +
            '<span class="mobile-nav-brand-name">IB GAMING</span>' +
            '<span class="mobile-nav-brand-tagline">PLAY · EAT · ENJOY</span>' +
        '</div>';

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "mobile-nav-close";
    closeButton.setAttribute("aria-label", "Tutup menu navigasi");
    closeButton.innerHTML = "&times;";

    drawerHeader.appendChild(drawerBrand);
    drawerHeader.appendChild(closeButton);

    const drawerLinks = document.createElement("nav");
    drawerLinks.className = "mobile-nav-links";

    const links = desktopNav.querySelectorAll("a");
    links.forEach(function (link) {
        const clone = link.cloneNode(true);
        clone.className = "mobile-nav-link";
        if (link.getAttribute("aria-current") === "page") {
            clone.classList.add("is-active");
            clone.setAttribute("aria-current", "page");
        }
        drawerLinks.appendChild(clone);
    });

    drawer.appendChild(drawerHeader);
    drawer.appendChild(drawerLinks);

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    function openDrawer() {
        drawer.classList.add("is-open");
        overlay.classList.add("is-open");
        document.body.classList.add("mobile-drawer-open");
        toggleButton.setAttribute("aria-expanded", "true");
    }

    function closeDrawer() {
        drawer.classList.remove("is-open");
        overlay.classList.remove("is-open");
        document.body.classList.remove("mobile-drawer-open");
        toggleButton.setAttribute("aria-expanded", "false");
    }

    toggleButton.addEventListener("click", function () {
        if (drawer.classList.contains("is-open")) {
            closeDrawer();
        } else {
            openDrawer();
        }
    });

    closeButton.addEventListener("click", closeDrawer);
    overlay.addEventListener("click", closeDrawer);

    drawerLinks.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
            closeDrawer();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && drawer.classList.contains("is-open")) {
            closeDrawer();
        }
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 768 && drawer.classList.contains("is-open")) {
            closeDrawer();
        }
    });
}


/**
 * ============================================
 * MOBILE APP SHELL (TOPBAR + BOTTOM NAV <= 768px)
 * ============================================
 */

function getUserRootPrefix() {
    const path = getPagePath();
    if (path.includes("/pages/user/booking/") || path.includes("/pages/user/fnb/")) {
        return "../";
    }
    if (path.includes("/pages/user/")) {
        return "";
    }
    return "pages/user/";
}

function initializeMobileAppShell() {
    const wrapper =
        document.querySelector(".dashboard-pelanggan") ||
        document.querySelector(".profile-page");
    if (!wrapper) {
        return;
    }

    const path = getPagePath();
    // Skip landing page (pages/index.html) which has its own mobile landing header
    if (path.endsWith("/pages/index.html") || path === "/index.html") {
        return;
    }

    const userPrefix = getUserRootPrefix();
    const assetLogo = getAssetPath("Icon/Logo.svg");
    const assetNotif = getAssetPath("Icon/Notif.svg");
    const isHomePage = path.endsWith("/pages/user/home.html") || path.endsWith("/home.html");
    const isBookingSection = path.includes("/pages/user/booking/");
    const isFnbSection = path.includes("/pages/user/fnb/") || path.endsWith("/cart.html");
    const isProfileSection = path.endsWith("/profile.html");

    /* 1. Inject Mobile App Topbar:
          - Beranda:        [☰]  [IB GAMING]  [🔔]
          - Detail/Subpage: [←]  [IB GAMING]  [🔔]
          - Akun:           [←]  [   Akun  ]  [  ]
    */
    if (!wrapper.querySelector(".mobile-app-topbar")) {
        const topbar = document.createElement("div");
        topbar.className = "mobile-app-topbar";
        topbar.setAttribute("role", "banner");

        let leftControlHtml = "";
        if (isHomePage) {
            leftControlHtml =
                '<button type="button" class="mobile-topbar-btn" id="mobileAppMenuTrigger" aria-label="Buka menu">' +
                    '<img src="' + getAssetPath("Icon/Menu.svg") + '" alt="">' +
                '</button>';
        } else {
            leftControlHtml =
                '<button type="button" class="mobile-topbar-btn" id="mobileAppBackTrigger" aria-label="Kembali">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                        '<line x1="19" y1="12" x2="5" y2="12"></line>' +
                        '<polyline points="12 19 5 12 12 5"></polyline>' +
                    '</svg>' +
                '</button>';
        }

        let centerHtml = "";
        if (isProfileSection) {
            centerHtml =
                '<span class="mobile-topbar-page-title">Akun</span>';
        } else {
            centerHtml =
                '<a href="' + userPrefix + 'home.html" class="mobile-topbar-brand">' +
                    '<img src="' + assetLogo + '" alt="IB Gaming">' +
                    '<span class="mobile-topbar-brand-text">' +
                        '<span class="mobile-topbar-brand-title">IB GAMING</span>' +
                        '<span class="mobile-topbar-brand-sub">PLAY · EAT · ENJOY</span>' +
                    '</span>' +
                '</a>';
        }

        let rightControlHtml = "";
        if (isProfileSection) {
            rightControlHtml = '<span class="mobile-topbar-spacer" aria-hidden="true"></span>';
        } else {
            rightControlHtml =
                '<a href="' + userPrefix + 'notification.html" class="mobile-topbar-btn" aria-label="Notifikasi">' +
                    '<img src="' + assetNotif + '" alt="">' +
                '</a>';
        }

        topbar.innerHTML = leftControlHtml + centerHtml + rightControlHtml;
        wrapper.insertBefore(topbar, wrapper.firstChild);

        const menuTrigger = topbar.querySelector("#mobileAppMenuTrigger");
        if (menuTrigger) {
            menuTrigger.addEventListener("click", function () {
                const existingToggle = document.querySelector(".mobile-menu-toggle");
                if (existingToggle) {
                    existingToggle.click();
                }
            });
        }

        const backTrigger = topbar.querySelector("#mobileAppBackTrigger");
        if (backTrigger) {
            const isDirectHomeBackPage =
                path.endsWith("/pesan-fnb.html") ||
                path.endsWith("/pembayaran-qris.html") ||
                path.endsWith("/pesanan-berhasil.html");

            backTrigger.addEventListener("click", function () {
                if (isDirectHomeBackPage) {
                    window.location.href = userPrefix + "home.html";
                    return;
                }

                const hasSameOriginReferrer =
                    document.referrer &&
                    document.referrer.indexOf(window.location.origin) === 0 &&
                    document.referrer !== window.location.href;

                if (hasSameOriginReferrer && window.history.length > 1) {
                    window.history.back();
                } else {
                    window.location.href = userPrefix + "home.html";
                }
            });
        }
    }

    /* 2. Inject Fixed Bottom Navigation: Beranda | Booking | F&B | Akun */
    if (!document.querySelector(".mobile-bottom-nav")) {
        const bottomNav = document.createElement("nav");
        bottomNav.className = "mobile-bottom-nav";
        bottomNav.setAttribute("aria-label", "Navigasi bawah aplikasi");

        bottomNav.innerHTML =
            '<a href="' + userPrefix + 'home.html" class="mobile-bottom-nav-item' + (isHomePage ? ' is-active' : '') + '">' +
                '<span class="mobile-bottom-nav-icon">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                        '<path d="M3 10.5L12 3l9 7.5"></path>' +
                        '<path d="M5 9.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"></path>' +
                    '</svg>' +
                '</span>' +
                '<span>Beranda</span>' +
            '</a>' +
            '<a href="' + userPrefix + 'booking/booking-member.html" class="mobile-bottom-nav-item' + (isBookingSection ? ' is-active' : '') + '">' +
                '<span class="mobile-bottom-nav-icon">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                        '<rect x="2" y="6" width="20" height="12" rx="4"></rect>' +
                        '<line x1="6" y1="12" x2="10" y2="12"></line>' +
                        '<line x1="8" y1="10" x2="8" y2="14"></line>' +
                        '<circle cx="15.5" cy="11" r="1" fill="currentColor"></circle>' +
                        '<circle cx="17.5" cy="13" r="1" fill="currentColor"></circle>' +
                    '</svg>' +
                '</span>' +
                '<span>Booking</span>' +
            '</a>' +
            '<a href="' + userPrefix + 'fnb/pesan-fnb.html" class="mobile-bottom-nav-item' + (isFnbSection ? ' is-active' : '') + '">' +
                '<span class="mobile-bottom-nav-icon">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                        '<path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>' +
                        '<path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>' +
                        '<line x1="6" y1="2" x2="6" y2="4"></line>' +
                        '<line x1="10" y1="2" x2="10" y2="4"></line>' +
                        '<line x1="14" y1="2" x2="14" y2="4"></line>' +
                    '</svg>' +
                '</span>' +
                '<span>F&amp;B</span>' +
            '</a>' +
            '<a href="' + userPrefix + 'profile.html" class="mobile-bottom-nav-item' + (isProfileSection ? ' is-active' : '') + '">' +
                '<span class="mobile-bottom-nav-icon">' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                        '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>' +
                        '<circle cx="12" cy="7" r="4"></circle>' +
                    '</svg>' +
                '</span>' +
                '<span>Akun</span>' +
            '</a>';

        document.body.appendChild(bottomNav);
    }
}


/**
 * ============================================
 * DOM READY
 * ============================================
 */

document.addEventListener("DOMContentLoaded", function () {

    console.log("IB Gaming Global JS Loaded");

    // Header otomatis Guest / Login
    initializeHeader();

    // Booking wajib login
    initializeBookingProtection();

    // Navigasi drawer mobile untuk halaman User (<= 768px)
    initializeUserMobileNav();

    // Mobile App Shell (Topbar + Bottom Navigation <= 768px)
    initializeMobileAppShell();

});