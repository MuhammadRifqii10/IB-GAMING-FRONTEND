/* ============================================
   IB GAMING - INDEX JAVASCRIPT
   (Same mobile interactions as home.html, guest state)
============================================ */

document.addEventListener("DOMContentLoaded", function () {

    /* ========================================
       CEK LOGIN
    ======================================== */

    function isLoggedIn() {
        const userData = localStorage.getItem("ibGamingUser");
        return userData !== null;
    }

    /* ========================================
       BOOKING PLAYSTATION - WAJIB LOGIN
    ======================================== */

    const bookingLinks = document.querySelectorAll(
        'a[href="pages/user/booking-form.html"]'
    );

    bookingLinks.forEach(function (bookingLink) {
        bookingLink.addEventListener("click", function (event) {
            event.preventDefault();
            if (isLoggedIn()) {
                window.location.href = "pages/user/booking-form.html";
            } else {
                window.location.href = "pages/auth/login.html";
            }
        });
    });

    /* ========================================
       PESAN F&B - TIDAK WAJIB LOGIN
    ======================================== */

    const fnbLinks = document.querySelectorAll(
        'a[href="pages/user/fnb-form.html"]'
    );

    fnbLinks.forEach(function (fnbLink) {
        fnbLink.addEventListener("click", function (event) {
            event.preventDefault();
            window.location.href = "pages/user/fnb-form.html";
        });
    });

    /* ========================================
       MOBILE DRAWER (SAME AS home.html)
    ======================================== */

    const drawer = document.getElementById("indexDrawer");
    const drawerOverlay = document.getElementById("indexDrawerOverlay");
    const menuBtn = document.getElementById("indexMobileMenuBtn");
    const drawerClose = document.getElementById("indexDrawerClose");
    const quickMoreBtn = document.getElementById("mobileQuickMoreBtn");

    function openDrawer() {
        if (!drawer || !drawerOverlay) return;
        drawer.classList.add("is-open");
        drawerOverlay.classList.add("is-open");
        document.body.classList.add("mobile-drawer-open");
        if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
    }

    function closeDrawer() {
        if (!drawer || !drawerOverlay) return;
        drawer.classList.remove("is-open");
        drawerOverlay.classList.remove("is-open");
        document.body.classList.remove("mobile-drawer-open");
        if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    }

    if (menuBtn) menuBtn.addEventListener("click", openDrawer);
    if (quickMoreBtn) quickMoreBtn.addEventListener("click", openDrawer);
    if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
    if (drawerOverlay) drawerOverlay.addEventListener("click", closeDrawer);

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeDrawer();
        }
    });

    /* ========================================
       HERO CAROUSEL & SEARCH (SAME AS home.html)
    ======================================== */

    const slides = document.querySelectorAll("#mobileHeroCarousel .m-hero-slide");
    const dots = document.querySelectorAll("#mobileHeroCarousel .m-hero-dot");
    let activeSlide = 0;

    function showSlide(index) {
        if (!slides.length) return;
        activeSlide = (index + slides.length) % slides.length;
        slides.forEach(function (slide, idx) {
            slide.classList.toggle("is-active", idx === activeSlide);
        });
        dots.forEach(function (dot, idx) {
            dot.classList.toggle("is-active", idx === activeSlide);
        });
    }

    if (slides.length > 1) {
        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                showSlide(Number(this.getAttribute("data-slide") || 0));
            });
        });

        setInterval(function () {
            if (window.innerWidth <= 768) {
                showSlide(activeSlide + 1);
            }
        }, 4500);
    }

    const mobileSearchInput = document.getElementById("mobileHomeSearchInput");
    const mobileServiceCards = document.querySelectorAll("#mobileServiceList .m-service-card");

    if (mobileSearchInput && mobileServiceCards.length) {
        mobileSearchInput.addEventListener("input", function () {
            const query = this.value.trim().toLowerCase();
            mobileServiceCards.forEach(function (card) {
                const haystack = (
                    (card.getAttribute("data-keywords") || "") +
                    " " +
                    card.textContent
                ).toLowerCase();
                card.style.display = !query || haystack.includes(query) ? "" : "none";
            });
        });
    }

    const filterBtn = document.getElementById("mobileHomeFilterBtn");
    if (filterBtn) {
        filterBtn.addEventListener("click", function () {
            const featured = document.getElementById("mobileFeaturedSection");
            if (featured) {
                featured.scrollIntoView({ behavior: "smooth" });
            }
        });
    }

});
