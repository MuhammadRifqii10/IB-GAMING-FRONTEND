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

    // pages/user/fnb/
    if (path.includes("/pages/user/fnb/")) {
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

});