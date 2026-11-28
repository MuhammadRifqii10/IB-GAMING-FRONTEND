document.addEventListener("DOMContentLoaded", function () {
    const successOrderNumber = document.getElementById("successOrderNumber");
    const successTableNumber = document.getElementById("successTableNumber");
    const successPaymentMethod = document.getElementById("successPaymentMethod");
    const successPaymentStatus = document.getElementById("successPaymentStatus");
    const successHeroDescription = document.getElementById("successHeroDescription");
    const successPaymentNoteTitle = document.getElementById("successPaymentNoteTitle");
    const successPaymentNoteText = document.getElementById("successPaymentNoteText");
    const successSummaryItems = document.getElementById("successSummaryItems");
    const successSummaryEmpty = document.getElementById("successSummaryEmpty");
    const successSummarySubtotal = document.getElementById("successSummarySubtotal");
    const successSummaryTotal = document.getElementById("successSummaryTotal");

    const MISSING_BOOKING_MESSAGE =
        "Data booking tidak ditemukan. Silakan kembali ke halaman booking.";

    let bookingData = null;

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

    function normalizePaymentMethod(rawMethod) {
        const lower = String(rawMethod || "").trim().toLowerCase();
        if (lower === "qris") {
            return "QRIS";
        }
        if (lower === "cash" || lower === "tunai" || lower === "tunai (cash)") {
            return "Tunai (Cash)";
        }
        return rawMethod ? String(rawMethod).trim() : "-";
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

        const paymentMethod = normalizePaymentMethod(params.get("paymentMethod"));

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
       RENDER ORDER INFO & SUMMARY
    ========================================================= */

    function createProductRow(label, name, priceText, imageSrc) {
        const row = document.createElement("div");
        row.className = "success-summary-product";

        if (imageSrc) {
            const imageWrap = document.createElement("div");
            imageWrap.className = "success-summary-product-image";

            const img = document.createElement("img");
            img.src = imageSrc;
            img.alt = name;
            imageWrap.appendChild(img);
            row.appendChild(imageWrap);
        }

        const info = document.createElement("div");
        info.className = "success-summary-product-info";

        const labelEl = document.createElement("span");
        labelEl.className = "success-summary-product-label";
        labelEl.textContent = label;

        const nameEl = document.createElement("p");
        nameEl.className = "success-summary-product-name";
        nameEl.textContent = name;

        const priceEl = document.createElement("span");
        priceEl.className = "success-summary-product-price";
        priceEl.textContent = priceText;

        info.appendChild(labelEl);
        info.appendChild(nameEl);
        info.appendChild(priceEl);
        row.appendChild(info);

        return row;
    }

    function createScheduleRow(label, value) {
        const row = document.createElement("div");
        row.className = "success-summary-schedule-row";

        const labelEl = document.createElement("span");
        labelEl.className = "success-summary-schedule-label";
        labelEl.textContent = label;

        const valueEl = document.createElement("span");
        valueEl.className = "success-summary-schedule-value";
        valueEl.textContent = value;

        row.appendChild(labelEl);
        row.appendChild(valueEl);

        return row;
    }

    function renderOrderDetails() {
        if (!bookingData) {
            if (successOrderNumber) {
                successOrderNumber.textContent = "-";
            }
            if (successTableNumber) {
                successTableNumber.textContent = "-";
            }
            if (successPaymentMethod) {
                successPaymentMethod.textContent = "-";
            }
            return;
        }

        if (successOrderNumber) {
            successOrderNumber.textContent = bookingData.bookingId;
        }

        if (successTableNumber) {
            successTableNumber.textContent =
                bookingData.tv !== "none"
                    ? bookingData.ps + " + " + bookingData.tv
                    : bookingData.ps;
        }

        if (successPaymentMethod) {
            successPaymentMethod.textContent = bookingData.paymentMethod;
        }

        const isQris = bookingData.paymentMethod === "QRIS";

        if (successPaymentStatus) {
            successPaymentStatus.className = isQris
                ? "success-status paid"
                : "success-status";
            successPaymentStatus.innerHTML =
                '<span class="success-status-dot"></span> ' +
                (isQris ? "Pembayaran Berhasil" : "Menunggu Pembayaran");
        }

        if (successHeroDescription) {
            successHeroDescription.textContent = isQris
                ? "Booking kamu berhasil diterima dan pembayaran melalui QRIS telah tercatat."
                : "Booking Kamu berhasil diterima. Silakan lakukan pembayaran tunai saat pengambilan unit.";
        }

        if (successPaymentNoteTitle && successPaymentNoteText) {
            if (isQris) {
                successPaymentNoteTitle.textContent = "Pembayaran QRIS";
                successPaymentNoteText.textContent =
                    "Pembayaran QRIS telah diterima. Tunjukkan ID Booking ini kepada petugas saat pengambilan unit di IB Gaming.";
            } else {
                successPaymentNoteTitle.textContent = "Pembayaran Tunai";
                successPaymentNoteText.textContent =
                    "Silakan lakukan pembayaran secara tunai di kasir IB Gaming saat pengambilan unit dengan nominal yang sesuai.";
            }
        }
    }

    function renderBookingSummary() {
        if (!successSummaryItems) {
            return;
        }

        successSummaryItems.innerHTML = "";

        if (!bookingData) {
            if (successSummaryEmpty) {
                const emptyText = successSummaryEmpty.querySelector("p");
                if (emptyText) {
                    emptyText.textContent = MISSING_BOOKING_MESSAGE;
                }
                successSummaryEmpty.classList.add("active");
            }
            if (successSummarySubtotal) {
                successSummarySubtotal.textContent = "-";
            }
            if (successSummaryTotal) {
                successSummaryTotal.textContent = "-";
            }
            return;
        }

        if (successSummaryEmpty) {
            successSummaryEmpty.classList.remove("active");
        }

        successSummaryItems.appendChild(
            createProductRow(
                "PlayStation",
                bookingData.ps,
                formatRupiah(bookingData.psPrice) + "/hari",
                bookingData.psImage
            )
        );

        if (bookingData.tv !== "none") {
            successSummaryItems.appendChild(
                createProductRow(
                    "Tambahan TV",
                    bookingData.tv,
                    formatRupiah(bookingData.tvPrice) + "/hari",
                    bookingData.tvImage
                )
            );
        }

        const scheduleBox = document.createElement("div");
        scheduleBox.className = "success-summary-schedule";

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

        successSummaryItems.appendChild(scheduleBox);

        const formattedTotal = formatRupiah(bookingData.total);
        if (successSummarySubtotal) {
            successSummarySubtotal.textContent = formattedTotal;
        }
        if (successSummaryTotal) {
            successSummaryTotal.textContent = formattedTotal;
        }
    }

    /* =========================================================
       INITIALIZE
    ========================================================= */

    loadBookingData();
    renderOrderDetails();
    renderBookingSummary();
});

