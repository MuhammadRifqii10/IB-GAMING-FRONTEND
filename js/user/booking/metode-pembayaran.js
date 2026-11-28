document.addEventListener("DOMContentLoaded", function () {
    const paymentSummaryItems = document.getElementById("paymentSummaryItems");
    const paymentSummaryError = document.getElementById("paymentSummaryError");
    const paymentSummarySubtotal = document.getElementById("paymentSummarySubtotal");
    const paymentErrorMessage = document.getElementById("paymentErrorMessage");
    const confirmPaymentButton = document.getElementById("confirmPaymentButton");
    const backToBookingButton = document.getElementById("backToBookingButton");
    const paymentRadios = Array.from(
        document.querySelectorAll('input[name="paymentMethod"]')
    );
    const paymentOptions = Array.from(
        document.querySelectorAll(".payment-option")
    );

    const MISSING_BOOKING_MESSAGE =
        "Data booking tidak ditemukan. Silakan kembali ke halaman booking.";
    const MISSING_PAYMENT_METHOD_MESSAGE =
        "Silakan pilih metode pembayaran terlebih dahulu.";

    let bookingData = null;
    let selectedPaymentMethod = "";

    /* =========================================================
       FORMATTER
    ========================================================= */

    function formatRupiah(value) {
        const numeric = Number(value);
        if (!Number.isFinite(numeric) || numeric < 0) {
            return "-";
        }
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0
        })
            .format(Math.round(numeric))
            .replace(/\s+/g, "");
    }

    function formatDate(dateString) {
        if (!dateString) {
            return "-";
        }

        const parsed = new Date(dateString + "T00:00:00");
        if (Number.isNaN(parsed.getTime())) {
            return dateString;
        }

        return parsed.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    function formatTime(timeString) {
        if (!timeString) {
            return "-";
        }

        const parts = timeString.split(":");
        if (parts.length < 2) {
            return timeString;
        }

        return parts[0].padStart(2, "0") + ":" + parts[1].padStart(2, "0");
    }

    function generateBookingId() {
        const now = new Date();
        return (
            "IBG-PS-" +
            now.getFullYear() +
            String(now.getMonth() + 1).padStart(2, "0") +
            String(now.getDate()).padStart(2, "0") +
            "-" +
            String(Math.floor(100 + Math.random() * 900))
        );
    }

    function normalizePaymentMethodLabel(value) {
        const lower = String(value || "").trim().toLowerCase();
        if (lower === "qris") {
            return "QRIS";
        }
        if (lower === "cash" || lower === "tunai" || lower === "tunai (cash)") {
            return "Tunai (Cash)";
        }
        return "";
    }

    /* =========================================================
       LOAD BOOKING DATA (URL QUERY PARAMETERS)
    ========================================================= */

    function loadBookingData() {
        const params = new URLSearchParams(window.location.search);

        const bookingId = (params.get("bookingId") || "").trim() || generateBookingId();

        const ps = (
            params.get("ps") ||
            params.get("playstation") ||
            ""
        ).trim();

        const psPrice = Number(
            params.get("psPrice") || params.get("playstationPrice") || 0
        );

        const psImage = (params.get("psImage") || "").trim();

        const tvRaw = (params.get("tv") || "none").trim();
        const tv =
            tvRaw === "" ||
            tvRaw.toLowerCase() === "none" ||
            tvRaw.toLowerCase() === "tidak menggunakan tv"
                ? "none"
                : tvRaw;

        const tvPrice =
            tv === "none" ? 0 : Number(params.get("tvPrice") || 0);

        const tvImage =
            tv === "none" ? "" : (params.get("tvImage") || "").trim();

        const pickupDate = (
            params.get("pickupDate") ||
            params.get("tanggalPengambilan") ||
            ""
        ).trim();

        const pickupTime = (
            params.get("pickupTime") ||
            params.get("jamPengambilan") ||
            ""
        ).trim();

        const returnDate = (
            params.get("returnDate") ||
            params.get("tanggalPengembalian") ||
            ""
        ).trim();

        let duration = Number(params.get("duration") || params.get("durasi") || 0);

        if ((!Number.isFinite(duration) || duration <= 0) && pickupDate && returnDate) {
            const start = new Date(pickupDate + "T00:00:00");
            const end = new Date(returnDate + "T00:00:00");
            if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
                const diffDays = Math.round(
                    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
                );
                duration = diffDays > 0 ? diffDays : 0;
            }
        }

        const totalParamRaw = params.get("total") || params.get("totalPrice");
        const parsedTotalParam =
            totalParamRaw !== null && totalParamRaw !== ""
                ? Number(totalParamRaw)
                : NaN;

        const computedTotal =
            Number.isFinite(psPrice) &&
            Number.isFinite(tvPrice) &&
            Number.isFinite(duration) &&
            duration > 0
                ? (psPrice + tvPrice) * duration
                : 0;

        const total =
            Number.isFinite(parsedTotalParam) && parsedTotalParam > 0
                ? parsedTotalParam
                : computedTotal;

        const paymentMethod = (params.get("paymentMethod") || "").trim();

        const hasValidBooking =
            Boolean(ps) &&
            Number.isFinite(total) &&
            total > 0 &&
            Number.isFinite(duration) &&
            duration > 0;

        if (!hasValidBooking) {
            bookingData = null;
            return null;
        }

        bookingData = {
            bookingId: bookingId,
            ps: ps,
            psPrice: Number.isFinite(psPrice) ? psPrice : 0,
            psImage: psImage,
            tv: tv,
            tvPrice: Number.isFinite(tvPrice) ? tvPrice : 0,
            tvImage: tvImage,
            pickupDate: pickupDate,
            pickupTime: pickupTime,
            returnDate: returnDate,
            duration: duration,
            total: total,
            paymentMethod: paymentMethod
        };

        return bookingData;
    }

    /* =========================================================
       RENDER RINGKASAN & TOTAL
    ========================================================= */

    function createProductRow(label, name, priceText, imageSrc) {
        const row = document.createElement("div");
        row.className = "booking-summary-product";

        if (imageSrc) {
            const imageWrap = document.createElement("div");
            imageWrap.className = "booking-summary-product-image";

            const img = document.createElement("img");
            img.src = imageSrc;
            img.alt = name;
            imageWrap.appendChild(img);
            row.appendChild(imageWrap);
        }

        const info = document.createElement("div");
        info.className = "booking-summary-product-info";

        const labelEl = document.createElement("span");
        labelEl.className = "booking-summary-product-label";
        labelEl.textContent = label;

        const nameEl = document.createElement("p");
        nameEl.className = "booking-summary-product-name";
        nameEl.textContent = name;

        const priceEl = document.createElement("span");
        priceEl.className = "booking-summary-product-price";
        priceEl.textContent = priceText;

        info.appendChild(labelEl);
        info.appendChild(nameEl);
        info.appendChild(priceEl);
        row.appendChild(info);

        return row;
    }

    function createScheduleRow(label, value) {
        const row = document.createElement("div");
        row.className = "booking-summary-schedule-row";

        const labelEl = document.createElement("span");
        labelEl.className = "booking-summary-schedule-label";
        labelEl.textContent = label;

        const valueEl = document.createElement("span");
        valueEl.className = "booking-summary-schedule-value";
        valueEl.textContent = value;

        row.appendChild(labelEl);
        row.appendChild(valueEl);

        return row;
    }

    function renderBookingSummary() {
        if (!paymentSummaryItems) {
            return;
        }

        paymentSummaryItems.innerHTML = "";

        if (!bookingData) {
            if (paymentSummaryError) {
                paymentSummaryError.hidden = false;
            }
            if (confirmPaymentButton) {
                confirmPaymentButton.disabled = true;
            }
            updateBookingTotal(null);
            return;
        }

        if (paymentSummaryError) {
            paymentSummaryError.hidden = true;
        }
        if (confirmPaymentButton) {
            confirmPaymentButton.disabled = false;
        }

        paymentSummaryItems.appendChild(
            createProductRow(
                "PlayStation",
                bookingData.ps,
                formatRupiah(bookingData.psPrice) + "/hari",
                bookingData.psImage
            )
        );

        if (bookingData.tv !== "none") {
            paymentSummaryItems.appendChild(
                createProductRow(
                    "Tambahan TV",
                    bookingData.tv,
                    formatRupiah(bookingData.tvPrice) + "/hari",
                    bookingData.tvImage
                )
            );
        }

        const scheduleBox = document.createElement("div");
        scheduleBox.className = "booking-summary-schedule";

        if (bookingData.tv === "none") {
            scheduleBox.appendChild(
                createScheduleRow("TV", "Tidak menggunakan TV")
            );
        }

        scheduleBox.appendChild(
            createScheduleRow("Tanggal Pengambilan", formatDate(bookingData.pickupDate))
        );
        scheduleBox.appendChild(
            createScheduleRow("Jam Pengambilan", formatTime(bookingData.pickupTime))
        );
        scheduleBox.appendChild(
            createScheduleRow("Tanggal Pengembalian", formatDate(bookingData.returnDate))
        );
        scheduleBox.appendChild(
            createScheduleRow("Durasi Sewa", bookingData.duration + " hari")
        );

        paymentSummaryItems.appendChild(scheduleBox);

        updateBookingTotal(bookingData.total);
    }

    function updateBookingTotal(totalAmount) {
        if (!paymentSummarySubtotal) {
            return;
        }

        if (totalAmount === null || totalAmount === undefined) {
            paymentSummarySubtotal.textContent = "-";
            return;
        }

        paymentSummarySubtotal.textContent = formatRupiah(totalAmount);
    }

    /* =========================================================
       VALIDASI & PESAN INLINE
    ========================================================= */

    function showValidationMessage(message) {
        if (!paymentErrorMessage) {
            return;
        }

        if (!message) {
            paymentErrorMessage.textContent = "";
            paymentErrorMessage.hidden = true;
            return;
        }

        paymentErrorMessage.textContent = message;
        paymentErrorMessage.hidden = false;
    }

    function validatePaymentMethod() {
        if (!bookingData) {
            showValidationMessage(MISSING_BOOKING_MESSAGE);
            return false;
        }

        const checkedRadio = paymentRadios.find(function (radio) {
            return radio.checked;
        });

        selectedPaymentMethod = checkedRadio ? checkedRadio.value : "";

        if (!selectedPaymentMethod) {
            showValidationMessage(MISSING_PAYMENT_METHOD_MESSAGE);
            return false;
        }

        showValidationMessage("");
        return true;
    }

    /* =========================================================
       METODE PEMBAYARAN
    ========================================================= */

    function syncSelectedOptionStyles() {
        paymentOptions.forEach(function (option) {
            const radio = option.querySelector('input[name="paymentMethod"]');
            const isChecked = Boolean(radio && radio.checked);
            option.classList.toggle("is-selected", isChecked);
        });
    }

    function handlePaymentMethod() {
        if (bookingData && bookingData.paymentMethod) {
            const normalized = normalizePaymentMethodLabel(bookingData.paymentMethod);
            const targetValue = normalized === "Tunai (Cash)" ? "cash" : normalized === "QRIS" ? "qris" : "";
            if (targetValue) {
                paymentRadios.forEach(function (radio) {
                    radio.checked = radio.value === targetValue;
                });
            }
        }

        const initialChecked = paymentRadios.find(function (radio) {
            return radio.checked;
        });
        selectedPaymentMethod = initialChecked ? initialChecked.value : "";
        syncSelectedOptionStyles();

        paymentRadios.forEach(function (radio) {
            radio.addEventListener("change", function () {
                if (!this.checked) {
                    return;
                }
                selectedPaymentMethod = this.value;
                syncSelectedOptionStyles();
                showValidationMessage("");
            });
        });
    }

    /* =========================================================
       TOMBOL KEMBALI & KONFIRMASI
    ========================================================= */

    function handleBackButton() {
        if (!backToBookingButton) {
            return;
        }

        backToBookingButton.addEventListener("click", function () {
            window.location.href = "booking-form.html";
        });
    }

    function buildForwardQueryString(paymentMethodLabel) {
        const params = new URLSearchParams({
            bookingId: bookingData.bookingId,
            ps: bookingData.ps,
            psPrice: String(bookingData.psPrice),
            psImage: bookingData.psImage,
            tv: bookingData.tv,
            tvPrice: String(bookingData.tvPrice),
            tvImage: bookingData.tvImage,
            pickupDate: bookingData.pickupDate,
            pickupTime: bookingData.pickupTime,
            returnDate: bookingData.returnDate,
            duration: String(bookingData.duration),
            total: String(bookingData.total),
            paymentMethod: paymentMethodLabel
        });

        return params.toString();
    }

    function handleConfirmPayment() {
        if (!confirmPaymentButton) {
            return;
        }

        confirmPaymentButton.addEventListener("click", function () {
            if (!validatePaymentMethod()) {
                return;
            }

            if (selectedPaymentMethod === "qris") {
                const queryString = buildForwardQueryString("QRIS");
                window.location.href = "pembayaran-qris.html?" + queryString;
                return;
            }

            if (selectedPaymentMethod === "cash") {
                const queryString = buildForwardQueryString("Tunai (Cash)");
                window.location.href = "pesanan-berhasil.html?" + queryString;
            }
        });
    }

    /* =========================================================
       INISIALISASI HALAMAN
    ========================================================= */

    function initializePaymentPage() {
        loadBookingData();
        renderBookingSummary();
        handlePaymentMethod();
        handleBackButton();
        handleConfirmPayment();
    }

    initializePaymentPage();
});
