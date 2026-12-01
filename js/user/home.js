/* ============================================
   IB GAMING - HOME JAVASCRIPT
============================================ */

document.addEventListener("DOMContentLoaded", function () {


    /* ========================================
       PROFILE DROPDOWN
    ======================================== */

    const profileButton =
        document.getElementById("profileButton");

    const profileDropdown =
        document.getElementById("profileDropdown");


    if (profileButton && profileDropdown) {


        /* ==============================
           BUKA / TUTUP DROPDOWN
        ============================== */

        profileButton.addEventListener(
            "click",
            function (event) {

                event.stopPropagation();


                const isOpen =
                    profileDropdown.classList.contains("show");


                if (isOpen) {

                    profileDropdown.classList.remove("show");

                    profileButton.classList.remove("active");

                    profileButton.setAttribute(
                        "aria-expanded",
                        "false"
                    );

                } else {

                    profileDropdown.classList.add("show");

                    profileButton.classList.add("active");

                    profileButton.setAttribute(
                        "aria-expanded",
                        "true"
                    );

                }

            }
        );


        /* ==============================
           KLIK DI LUAR DROPDOWN
        ============================== */

        document.addEventListener(
            "click",
            function (event) {

                if (
                    !profileButton.contains(event.target) &&
                    !profileDropdown.contains(event.target)
                ) {

                    profileDropdown.classList.remove(
                        "show"
                    );

                    profileButton.classList.remove(
                        "active"
                    );

                    profileButton.setAttribute(
                        "aria-expanded",
                        "false"
                    );

                }

            }
        );

    }


    /* ========================================
       LOGOUT
    ======================================== */

    const logoutButton =
        document.getElementById("logoutButton");


    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            function () {


                /*
                 * Hapus data login
                 */

                localStorage.removeItem(
                    "ibGamingUser"
                );


                localStorage.removeItem(
                    "ibGamingRememberedUser"
                );


                /*
                 * Kembali ke halaman login
                 *
                 * Path sesuaikan dengan posisi
                 * home.html kamu.
                 */

                window.location.href =
                    "../index.html";

            }
        );

    }

    /* ========================================
       MOBILE APP HOME INTERACTIONS
    ======================================== */

    const greetingNameEl = document.getElementById("mobileGreetingName");
    if (greetingNameEl) {
        try {
            const rawUser = localStorage.getItem("ibGamingUser");
            if (rawUser) {
                const parsedUser = JSON.parse(rawUser);
                const displayName =
                    parsedUser.fullName ||
                    parsedUser.name ||
                    parsedUser.username;
                if (displayName) {
                    greetingNameEl.textContent = displayName;
                }
            } else {
                const dropdownName = document.querySelector(".dropdown-profile-name");
                if (dropdownName && dropdownName.textContent.trim()) {
                    greetingNameEl.textContent = dropdownName.textContent.trim();
                }
            }
        } catch (err) {
            // Keep default greeting name
        }
    }

    /* Hero Banner Carousel */
    const slides = document.querySelectorAll("#mobileHeroCarousel .m-hero-slide");
    const dots = document.querySelectorAll("#mobileHeroCarousel .m-hero-dot");
    let activeSlide = 0;

    function showSlide(index) {
        if (!slides.length) {
            return;
        }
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
                const targetIdx = Number(this.getAttribute("data-slide") || 0);
                showSlide(targetIdx);
            });
        });

        setInterval(function () {
            if (window.innerWidth <= 768) {
                showSlide(activeSlide + 1);
            }
        }, 4500);
    }

    /* Mobile Search Filtering */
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

    /* Quick Menu "Lainnya" & Filter button open drawer */
    const quickMoreBtn = document.getElementById("mobileQuickMoreBtn");
    const homeFilterBtn = document.getElementById("mobileHomeFilterBtn");

    function triggerMobileDrawer() {
        const toggle = document.querySelector(".mobile-menu-toggle");
        if (toggle) {
            toggle.click();
        }
    }

    if (quickMoreBtn) {
        quickMoreBtn.addEventListener("click", triggerMobileDrawer);
    }
    if (homeFilterBtn) {
        homeFilterBtn.addEventListener("click", function () {
            const featured = document.getElementById("mobileFeaturedSection");
            if (featured) {
                featured.scrollIntoView({ behavior: "smooth" });
            }
        });
    }

});