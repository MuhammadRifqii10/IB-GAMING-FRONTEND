document.addEventListener("DOMContentLoaded", function () {
    const qrisSummaryItems = document.getElementById("qrisSummaryItems");
    const qrisSummaryEmpty = document.getElementById("qrisSummaryEmpty");
    const qrisSummarySubtotal = document.getElementById("qrisSummarySubtotal");
    const qrisSummaryTotal = document.getElementById("qrisSummaryTotal");
    const paymentAmount = document.getElementById("paymentAmount");
    const paymentMethodValue = document.getElementById("paymentMethodValue");
    const paymentOrderNumber = document.getElementById("paymentOrderNumber");
    const paymentPickupDate = document.getElementById("paymentPickupDate");
    const paymentPickupTime = document.getElementById("paymentPickupTime");
    const paymentStatus = document.getElementById("paymentStatus");
    const paymentTimer = document.getElementById("paymentTimer");
    const qrisBackButton = document.getElementById("qrisBackButton");
    const confirmQrisPaymentButton = document.getElementById("confirmQrisPaymentButton");

    const MISSING_BOOKING_MESSAGE =
        "Data booking tidak ditemukan. Silakan kembali ke halaman booking.";

    let bookingData = null;
    let countdownInterval = null;
    let remainingSeconds = 5 * 60;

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

    function formatDate(dateValue) {
        if (!dateValue) {
            return "-";
        }

        const date = new Date(dateValue + "T00:00:00");
        if (Number.isNaN(date.getTime())) {
            return dateValue;
        }

        return date.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    function formatTime(timeValue) {
        if (!timeValue) {
            return "-";
        }

        const parts = timeValue.split(":");
        if (parts.length < 2) {
            return timeValue;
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

    /* =========================================================
       LOAD BOOKING DATA (URL QUERY PARAMETERS)
    ========================================================= */

    function loadBookingData() {
        const params = new URLSearchParams(window.location.search);

        const bookingId =
            (params.get("bookingId") || params.get("orderNumber") || "").trim() ||
            generateBookingId();

        const ps = (params.get("ps") || params.get("playstation") || "").trim();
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

        const tvPrice = tv === "none" ? 0 : Number(params.get("tvPrice") || 0);
        const tvImage = tv === "none" ? "" : (params.get("tvImage") || "").trim();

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
            paymentMethod: "QRIS"
        };

        return bookingData;
    }

    function buildQueryString() {
        if (!bookingData) {
            return "";
        }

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
            paymentMethod: "QRIS"
        });

        return params.toString();
    }

    /* =========================================================
       RENDER SUMMARY & PAYMENT INFO
    ========================================================= */

    function createProductRow(label, name, priceText, imageSrc) {
        const row = document.createElement("div");
        row.className = "qris-summary-product";

        if (imageSrc) {
            const imageWrap = document.createElement("div");
            imageWrap.className = "qris-summary-product-image";

            const img = document.createElement("img");
            img.src = imageSrc;
            img.alt = name;
            imageWrap.appendChild(img);
            row.appendChild(imageWrap);
        }

        const info = document.createElement("div");
        info.className = "qris-summary-product-info";

        const labelEl = document.createElement("span");
        labelEl.className = "qris-summary-product-label";
        labelEl.textContent = label;

        const nameEl = document.createElement("p");
        nameEl.className = "qris-summary-product-name";
        nameEl.textContent = name;

        const priceEl = document.createElement("span");
        priceEl.className = "qris-summary-product-price";
        priceEl.textContent = priceText;

        info.appendChild(labelEl);
        info.appendChild(nameEl);
        info.appendChild(priceEl);
        row.appendChild(info);

        return row;
    }

    function createScheduleRow(label, value) {
        const row = document.createElement("div");
        row.className = "qris-summary-schedule-row";

        const labelEl = document.createElement("span");
        labelEl.className = "qris-summary-schedule-label";
        labelEl.textContent = label;

        const valueEl = document.createElement("span");
        valueEl.className = "qris-summary-schedule-value";
        valueEl.textContent = value;

        row.appendChild(labelEl);
        row.appendChild(valueEl);

        return row;
    }

    function updateSummaryTotal(total) {
        const displayValue =
            total === null || total === undefined ? "-" : formatRupiah(total);

        if (qrisSummarySubtotal) {
            qrisSummarySubtotal.textContent = displayValue;
        }
        if (qrisSummaryTotal) {
            qrisSummaryTotal.textContent = displayValue;
        }
        if (paymentAmount) {
            paymentAmount.textContent = displayValue;
        }
    }

    function renderBookingSummary() {
        if (!qrisSummaryItems) {
            return;
        }

        qrisSummaryItems.innerHTML = "";

        if (!bookingData) {
            if (qrisSummaryEmpty) {
                const emptyText = qrisSummaryEmpty.querySelector("p");
                if (emptyText) {
                    emptyText.textContent = MISSING_BOOKING_MESSAGE;
                }
                qrisSummaryEmpty.classList.add("active");
            }
            if (confirmQrisPaymentButton) {
                confirmQrisPaymentButton.disabled = true;
            }
            updateSummaryTotal(null);
            return;
        }

        if (qrisSummaryEmpty) {
            qrisSummaryEmpty.classList.remove("active");
        }
        if (confirmQrisPaymentButton) {
            confirmQrisPaymentButton.disabled = false;
        }

        qrisSummaryItems.appendChild(
            createProductRow(
                "PlayStation",
                bookingData.ps,
                formatRupiah(bookingData.psPrice) + "/hari",
                bookingData.psImage
            )
        );

        if (bookingData.tv !== "none") {
            qrisSummaryItems.appendChild(
                createProductRow(
                    "Tambahan TV",
                    bookingData.tv,
                    formatRupiah(bookingData.tvPrice) + "/hari",
                    bookingData.tvImage
                )
            );
        }

        const scheduleBox = document.createElement("div");
        scheduleBox.className = "qris-summary-schedule";

        if (bookingData.tv === "none") {
            scheduleBox.appendChild(createScheduleRow("TV", "Tidak menggunakan TV"));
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
        scheduleBox.appendChild(
            createScheduleRow("Metode Pembayaran", bookingData.paymentMethod)
        );

        qrisSummaryItems.appendChild(scheduleBox);

        updateSummaryTotal(bookingData.total);
    }

    function renderPaymentInformation() {
        if (!bookingData) {
            if (paymentAmount) {
                paymentAmount.textContent = "-";
            }
            if (paymentOrderNumber) {
                paymentOrderNumber.textContent = "-";
            }
            if (paymentPickupDate) {
                paymentPickupDate.textContent = "-";
            }
            if (paymentPickupTime) {
                paymentPickupTime.textContent = "-";
            }
            return;
        }

        if (paymentAmount) {
            paymentAmount.textContent = formatRupiah(bookingData.total);
        }
        if (paymentMethodValue) {
            paymentMethodValue.textContent = bookingData.paymentMethod;
        }
        if (paymentOrderNumber) {
            paymentOrderNumber.textContent = bookingData.bookingId;
        }
        if (paymentPickupDate) {
            paymentPickupDate.textContent = formatDate(bookingData.pickupDate);
        }
        if (paymentPickupTime) {
            paymentPickupTime.textContent = formatTime(bookingData.pickupTime);
        }
    }

    /* =========================================================
       STATUS & COUNTDOWN TIMER
    ========================================================= */

    function setPaymentStatus(status, text) {
        if (!paymentStatus) {
            return;
        }

        paymentStatus.className = "payment-status " + status;
        paymentStatus.innerHTML =
            '<span class="payment-status-dot"></span> ' + text;
    }

    function formatTimer(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;
        return (
            String(minutes).padStart(2, "0") +
            " : " +
            String(remaining).padStart(2, "0")
        );
    }

    function updateTimerDisplay() {
        if (!paymentTimer) {
            return;
        }
        paymentTimer.textContent = formatTimer(remainingSeconds);
    }

    function handleTimerExpired() {
        clearInterval(countdownInterval);
        remainingSeconds = 0;
        updateTimerDisplay();
        setPaymentStatus("expired", "Pembayaran Kedaluwarsa");
        if (confirmQrisPaymentButton) {
            confirmQrisPaymentButton.disabled = true;
        }
    }

    function startCountdown() {
        clearInterval(countdownInterval);
        remainingSeconds = 5 * 60;
        updateTimerDisplay();

        countdownInterval = setInterval(function () {
            remainingSeconds--;
            updateTimerDisplay();
            if (remainingSeconds <= 0) {
                handleTimerExpired();
            }
        }, 1000);
    }

    /* =========================================================
       NAVIGASI (KEMBALI & SELESAI PEMBAYARAN)
    ========================================================= */

    function setupNavigation() {
        const queryString = buildQueryString();

        if (qrisBackButton) {
            qrisBackButton.href = queryString
                ? "metode-pembayaran.html?" + queryString
                : "metode-pembayaran.html";
        }

        function goToOrderSuccess() {
            if (!bookingData) {
                return;
            }
            clearInterval(countdownInterval);
            setPaymentStatus("success", "Pembayaran Berhasil");
            window.location.href = "pesanan-berhasil.html?" + buildQueryString();
        }

        if (confirmQrisPaymentButton) {
            confirmQrisPaymentButton.addEventListener("click", goToOrderSuccess);
        }

        window.completeQrisPayment = goToOrderSuccess;
    }

    /* =========================================================
       INITIALIZE
    ========================================================= */

    loadBookingData();
    renderBookingSummary();
    renderPaymentInformation();
    setupNavigation();

    if (bookingData) {
        setPaymentStatus("pending", "Menunggu Pembayaran");
        startCountdown();
    } else {
        setPaymentStatus("failed", "Data Booking Tidak Ditemukan");
        if (paymentTimer) {
            paymentTimer.textContent = "00 : 00";
        }
    }
});
