/* =========================================================
   BOOKING FORM — IB Gaming (User)
   - Custom Date Picker & Custom Time Picker (desain IB Gaming, tanpa popup browser)
   - Sinkronisasi perangkat (PS & TV) termasuk gambar dari card terpilih
   - Sinkronisasi tanggal, jam, durasi, dan total harga ke Ringkasan Booking realtime
   - Validasi tanggal inline + blokir tanggal yang sudah lewat
   - Tanpa localStorage, sessionStorage, cookie, atau library eksternal
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    var MONTH_NAMES = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];

    var WEEKDAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

    /* =========================================================
       ELEMEN FORM & PICKER
    ========================================================= */

    var playStationInputs = document.querySelectorAll('input[name="playstation"]');
    var tvInputs = document.querySelectorAll('input[name="tv"]');

    var pickupDateInput = document.getElementById("pickupDate");
    var pickupTimeInput = document.getElementById("pickupTime");
    var returnDateInput = document.getElementById("returnDate");

    var pickupDateDropdown = document.getElementById("pickupDateDropdown");
    var pickupTimeDropdown = document.getElementById("pickupTimeDropdown");
    var returnDateDropdown = document.getElementById("returnDateDropdown");

    var dateErrorEl = document.getElementById("bookingDateError");
    var continueButton = document.getElementById("continueBookingButton");

    /* =========================================================
       ELEMEN RINGKASAN BOOKING
    ========================================================= */

    var summaryPlayStation = document.getElementById("summaryPlayStation");
    var summaryPlayStationImage = document.getElementById("summaryPlayStationImage");
    var summaryPlayStationPrice = document.getElementById("summaryPlayStationPrice");

    var summaryTV = document.getElementById("summaryTV");
    var summaryTVImage = document.getElementById("summaryTVImage");
    var summaryTVPrice = document.getElementById("summaryTVPrice");
    var summaryTVDevice = document.getElementById("summaryTVDevice");

    var summaryPickupDate = document.getElementById("summaryPickupDate");
    var summaryPickupTime = document.getElementById("summaryPickupTime");
    var summaryReturnDate = document.getElementById("summaryReturnDate");
    var summaryDuration = document.getElementById("summaryDuration");
    var summaryTotal = document.getElementById("summaryTotal");

    if (
        !pickupDateInput ||
        !pickupTimeInput ||
        !returnDateInput ||
        !pickupDateDropdown ||
        !pickupTimeDropdown ||
        !returnDateDropdown ||
        !continueButton ||
        !summaryPlayStation ||
        !summaryPlayStationImage ||
        !summaryPlayStationPrice ||
        !summaryTV ||
        !summaryTVImage ||
        !summaryTVPrice ||
        !summaryTVDevice ||
        !summaryPickupDate ||
        !summaryPickupTime ||
        !summaryReturnDate ||
        !summaryDuration ||
        !summaryTotal
    ) {
        console.error("Booking Form: Ada elemen HTML yang tidak ditemukan.");
        return;
    }

    /* =========================================================
       STATE (IN-MEMORY ONLY)
    ========================================================= */

    var now = new Date();
    var todayISO = toISODate(now.getFullYear(), now.getMonth(), now.getDate());

    var bookingState = {
        pickupISO: "",
        returnISO: "",
        pickupTime: ""
    };

    var calendarView = {
        pickupDate: { year: now.getFullYear(), month: now.getMonth() },
        returnDate: { year: now.getFullYear(), month: now.getMonth() }
    };

    var pickerConfigs = {
        pickupDate: {
            input: pickupDateInput,
            dropdown: pickupDateDropdown,
            wrapper: pickupDateInput.closest(".custom-picker-wrapper")
        },
        returnDate: {
            input: returnDateInput,
            dropdown: returnDateDropdown,
            wrapper: returnDateInput.closest(".custom-picker-wrapper")
        },
        pickupTime: {
            input: pickupTimeInput,
            dropdown: pickupTimeDropdown,
            wrapper: pickupTimeInput.closest(".custom-picker-wrapper")
        }
    };

    /* =========================================================
       HELPER TANGGAL & HARGA
    ========================================================= */

    function toISODate(year, monthIndex, day) {
        var y = String(year);
        var m = String(monthIndex + 1).padStart(2, "0");
        var d = String(day).padStart(2, "0");
        return y + "-" + m + "-" + d;
    }

    function formatDisplayDate(isoDate) {
        if (!isoDate) return "";
        var parts = isoDate.split("-");
        if (parts.length !== 3) return "";
        return parts[2] + "/" + parts[1] + "/" + parts[0];
    }

    function formatPrice(price) {
        return "Rp" + Number(price || 0).toLocaleString("id-ID");
    }

    function getSelectedPlayStation() {
        return document.querySelector('input[name="playstation"]:checked');
    }

    function getSelectedTV() {
        return document.querySelector('input[name="tv"]:checked');
    }

    function getCardImage(inputEl) {
        if (!inputEl) return null;
        var card = inputEl.closest(".device-option");
        return card ? card.querySelector("img") : null;
    }

    function updateSummaryImage(targetImg, sourceImg, fallbackAlt) {
        if (sourceImg && sourceImg.getAttribute("src")) {
            targetImg.src = sourceImg.getAttribute("src");
            targetImg.alt = sourceImg.alt || fallbackAlt || "";
            targetImg.style.display = "block";
        } else {
            targetImg.removeAttribute("src");
            targetImg.alt = "";
            targetImg.style.display = "none";
        }
    }

    function showDateError(message) {
        if (dateErrorEl) {
            dateErrorEl.textContent = message;
            dateErrorEl.hidden = !message;
        }
        returnDateInput.classList.toggle("is-invalid", Boolean(message));
    }

    /* =========================================================
       BUKA / TUTUP PICKER
    ========================================================= */

    function closeAllPickers() {
        Object.keys(pickerConfigs).forEach(function (key) {
            var cfg = pickerConfigs[key];
            if (cfg.dropdown) cfg.dropdown.hidden = true;
            if (cfg.wrapper) cfg.wrapper.classList.remove("is-open");
        });
    }

    function openPicker(pickerKey) {
        var cfg = pickerConfigs[pickerKey];
        if (!cfg || !cfg.dropdown) return;

        var wasOpen = !cfg.dropdown.hidden;
        closeAllPickers();

        if (wasOpen) return;

        if (pickerKey === "pickupDate" || pickerKey === "returnDate") {
            syncCalendarViewToSelected(pickerKey);
            renderCalendar(pickerKey);
        } else if (pickerKey === "pickupTime") {
            renderTimeOptions();
        }

        cfg.dropdown.hidden = false;
        if (cfg.wrapper) cfg.wrapper.classList.add("is-open");
    }

    function syncCalendarViewToSelected(pickerKey) {
        var selectedISO =
            pickerKey === "pickupDate"
                ? bookingState.pickupISO
                : bookingState.returnISO || bookingState.pickupISO;

        if (selectedISO) {
            var parts = selectedISO.split("-");
            calendarView[pickerKey].year = Number(parts[0]);
            calendarView[pickerKey].month = Number(parts[1]) - 1;
        }
    }

    /* =========================================================
       CUSTOM DATE PICKER
    ========================================================= */

    function getMinISOForPicker(pickerKey) {
        if (pickerKey === "returnDate" && bookingState.pickupISO) {
            return bookingState.pickupISO;
        }
        return todayISO;
    }

    function changeMonth(pickerKey, delta) {
        var view = calendarView[pickerKey];
        var nextMonth = view.month + delta;
        if (nextMonth < 0) {
            view.month = 11;
            view.year -= 1;
        } else if (nextMonth > 11) {
            view.month = 0;
            view.year += 1;
        } else {
            view.month = nextMonth;
        }
        renderCalendar(pickerKey);
    }

    function updatePickupDate(isoDate) {
        bookingState.pickupISO = isoDate;
        pickupDateInput.value = formatDisplayDate(isoDate);

        if (bookingState.returnISO && bookingState.returnISO < isoDate) {
            bookingState.returnISO = "";
            returnDateInput.value = "";
            showDateError("Tanggal pengembalian harus setelah tanggal pengambilan.");
        } else {
            showDateError("");
        }

        updateSummary();
    }

    function updateReturnDate(isoDate) {
        bookingState.returnISO = isoDate;
        returnDateInput.value = formatDisplayDate(isoDate);

        if (bookingState.pickupISO && isoDate <= bookingState.pickupISO) {
            showDateError("Tanggal pengembalian harus setelah tanggal pengambilan.");
        } else {
            showDateError("");
        }

        updateSummary();
    }

    function selectDate(pickerKey, isoDate) {
        if (pickerKey === "pickupDate") {
            updatePickupDate(isoDate);
        } else if (pickerKey === "returnDate") {
            updateReturnDate(isoDate);
        }
        closeAllPickers();
    }

    function renderCalendar(pickerKey) {
        var cfg = pickerConfigs[pickerKey];
        var dropdown = cfg.dropdown;
        var view = calendarView[pickerKey];
        var minISO = getMinISOForPicker(pickerKey);
        var selectedISO =
            pickerKey === "pickupDate" ? bookingState.pickupISO : bookingState.returnISO;

        dropdown.innerHTML = "";

        // Header bulan + tombol navigasi
        var header = document.createElement("div");
        header.className = "calendar-header";

        var prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "calendar-nav-btn";
        prevBtn.setAttribute("aria-label", "Bulan sebelumnya");
        prevBtn.textContent = "‹";
        prevBtn.addEventListener("click", function (event) {
            event.stopPropagation();
            changeMonth(pickerKey, -1);
        });

        var title = document.createElement("p");
        title.className = "calendar-month-label";
        title.textContent = MONTH_NAMES[view.month] + " " + view.year;

        var nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "calendar-nav-btn";
        nextBtn.setAttribute("aria-label", "Bulan berikutnya");
        nextBtn.textContent = "›";
        nextBtn.addEventListener("click", function (event) {
            event.stopPropagation();
            changeMonth(pickerKey, 1);
        });

        header.appendChild(prevBtn);
        header.appendChild(title);
        header.appendChild(nextBtn);
        dropdown.appendChild(header);

        // Nama hari
        var weekdaysEl = document.createElement("div");
        weekdaysEl.className = "calendar-weekdays";
        WEEKDAY_NAMES.forEach(function (dayName) {
            var span = document.createElement("span");
            span.className = "calendar-weekday";
            span.textContent = dayName;
            weekdaysEl.appendChild(span);
        });
        dropdown.appendChild(weekdaysEl);

        // Grid tanggal
        var daysEl = document.createElement("div");
        daysEl.className = "calendar-days";

        var firstDayOfWeek = new Date(view.year, view.month, 1).getDay();
        var daysInMonth = new Date(view.year, view.month + 1, 0).getDate();

        for (var blank = 0; blank < firstDayOfWeek; blank++) {
            var emptyCell = document.createElement("span");
            emptyCell.className = "calendar-day-empty";
            daysEl.appendChild(emptyCell);
        }

        for (var day = 1; day <= daysInMonth; day++) {
            (function (d) {
                var iso = toISODate(view.year, view.month, d);
                var isDisabled = iso < minISO;
                var isToday = iso === todayISO;
                var isSelected = iso === selectedISO;

                var dayBtn = document.createElement("button");
                dayBtn.type = "button";
                dayBtn.className = "calendar-day";
                dayBtn.textContent = String(d);

                if (isToday) dayBtn.classList.add("is-today");
                if (isSelected) dayBtn.classList.add("is-selected");
                if (isDisabled) {
                    dayBtn.classList.add("is-disabled");
                    dayBtn.disabled = true;
                } else {
                    dayBtn.addEventListener("click", function (event) {
                        event.stopPropagation();
                        selectDate(pickerKey, iso);
                    });
                }

                daysEl.appendChild(dayBtn);
            })(day);
        }

        dropdown.appendChild(daysEl);
    }

    function initializeDatePicker() {
        ["pickupDate", "returnDate"].forEach(function (pickerKey) {
            var cfg = pickerConfigs[pickerKey];
            var triggerBtn = cfg.wrapper ? cfg.wrapper.querySelector(".custom-picker-trigger") : null;

            cfg.input.addEventListener("click", function (event) {
                event.stopPropagation();
                openPicker(pickerKey);
            });

            if (triggerBtn) {
                triggerBtn.addEventListener("click", function (event) {
                    event.stopPropagation();
                    openPicker(pickerKey);
                });
            }
        });
    }

    /* =========================================================
       CUSTOM TIME PICKER
    ========================================================= */

    function generateTimeSlots() {
        var slots = [];
        for (var hour = 8; hour <= 23; hour++) {
            var h = String(hour).padStart(2, "0");
            slots.push(h + ":00");
            slots.push(h + ":30");
        }
        return slots;
    }

    function selectTime(timeValue) {
        bookingState.pickupTime = timeValue;
        pickupTimeInput.value = timeValue;
        updateSummary();
        closeAllPickers();
    }

    function renderTimeOptions() {
        var dropdown = pickerConfigs.pickupTime.dropdown;
        dropdown.innerHTML = "";

        var header = document.createElement("div");
        header.className = "time-picker-header";
        header.textContent = "Pilih Waktu";
        dropdown.appendChild(header);

        var list = document.createElement("div");
        list.className = "time-picker-list";

        generateTimeSlots().forEach(function (slot) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "time-option";
            btn.textContent = slot;

            if (slot === bookingState.pickupTime) {
                btn.classList.add("is-selected");
            }

            btn.addEventListener("click", function (event) {
                event.stopPropagation();
                selectTime(slot);
            });

            list.appendChild(btn);
        });

        dropdown.appendChild(list);
    }

    function initializeTimePicker() {
        var cfg = pickerConfigs.pickupTime;
        var triggerBtn = cfg.wrapper ? cfg.wrapper.querySelector(".custom-picker-trigger") : null;

        cfg.input.addEventListener("click", function (event) {
            event.stopPropagation();
            openPicker("pickupTime");
        });

        if (triggerBtn) {
            triggerBtn.addEventListener("click", function (event) {
                event.stopPropagation();
                openPicker("pickupTime");
            });
        }
    }

    /* =========================================================
       UPDATE RINGKASAN BOOKING
    ========================================================= */

    function updateSelectedPlayStation() {
        var selectedPS = getSelectedPlayStation();

        if (!selectedPS) {
            summaryPlayStation.textContent = "Belum dipilih";
            summaryPlayStationPrice.textContent = "-";
            updateSummaryImage(summaryPlayStationImage, null, "");
            return;
        }

        var price = Number(selectedPS.dataset.price || 0);
        summaryPlayStation.textContent = selectedPS.value;
        summaryPlayStationPrice.textContent = formatPrice(price) + "/hari";

        var selectedImage = getCardImage(selectedPS);
        updateSummaryImage(summaryPlayStationImage, selectedImage, selectedPS.value);
    }

    function updateSelectedTV() {
        var selectedTV = getSelectedTV();

        if (!selectedTV || selectedTV.value === "none") {
            summaryTV.textContent = "Tidak digunakan";
            summaryTVPrice.textContent = "-";
            updateSummaryImage(summaryTVImage, null, "");
            summaryTVDevice.style.display = "none";
            return;
        }

        summaryTVDevice.style.display = "flex";
        summaryTV.textContent = selectedTV.value;

        var price = Number(selectedTV.dataset.price || 0);
        summaryTVPrice.textContent = formatPrice(price) + "/hari";

        var selectedImage = getCardImage(selectedTV);
        updateSummaryImage(summaryTVImage, selectedImage, selectedTV.value);
    }

    function calculateDuration() {
        if (!bookingState.pickupISO || !bookingState.returnISO) {
            return 0;
        }
        var pickup = new Date(bookingState.pickupISO + "T00:00:00");
        var returned = new Date(bookingState.returnISO + "T00:00:00");
        var diffDays = Math.round((returned.getTime() - pickup.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays > 0 ? diffDays : 0;
    }

    function updateDuration() {
        var duration = calculateDuration();
        summaryDuration.textContent = duration + " hari";
        return duration;
    }

    function updateTotal(duration) {
        var selectedPS = getSelectedPlayStation();
        var selectedTV = getSelectedTV();

        var psPrice = selectedPS ? Number(selectedPS.dataset.price || 0) : 0;
        var tvPrice =
            selectedTV && selectedTV.value !== "none"
                ? Number(selectedTV.dataset.price || 0)
                : 0;

        var total = (psPrice + tvPrice) * duration;
        summaryTotal.textContent = formatPrice(total);
    }

    function updateSummary() {
        updateSelectedPlayStation();
        updateSelectedTV();

        summaryPickupDate.textContent = formatDisplayDate(bookingState.pickupISO) || "-";
        summaryPickupTime.textContent = bookingState.pickupTime || "-";
        summaryReturnDate.textContent = formatDisplayDate(bookingState.returnISO) || "-";

        var duration = updateDuration();
        updateTotal(duration);
    }

    /* =========================================================
       EVENT LISTENERS GLOBAL & FORM
    ========================================================= */

    playStationInputs.forEach(function (input) {
        input.addEventListener("change", updateSummary);
    });

    tvInputs.forEach(function (input) {
        input.addEventListener("change", updateSummary);
    });

    document.addEventListener("click", function () {
        closeAllPickers();
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeAllPickers();
        }
    });

    continueButton.addEventListener("click", function () {
        if (!getSelectedPlayStation()) {
            showDateError("Silakan pilih PlayStation terlebih dahulu.");
            return;
        }

        if (!bookingState.pickupISO) {
            showDateError("Silakan pilih tanggal pengambilan.");
            openPicker("pickupDate");
            return;
        }

        if (!bookingState.pickupTime) {
            showDateError("Silakan pilih jam pengambilan.");
            openPicker("pickupTime");
            return;
        }

        if (!bookingState.returnISO) {
            showDateError("Silakan pilih tanggal pengembalian.");
            openPicker("returnDate");
            return;
        }

        if (calculateDuration() <= 0) {
            showDateError("Tanggal pengembalian harus setelah tanggal pengambilan.");
            openPicker("returnDate");
            return;
        }

        showDateError("");

        var selectedPS = getSelectedPlayStation();
        var selectedTV = getSelectedTV();
        var psPrice = Number(selectedPS.dataset.price || 0);
        var tvValue = selectedTV && selectedTV.value !== "none" ? selectedTV.value : "none";
        var tvPrice = tvValue !== "none" ? Number(selectedTV.dataset.price || 0) : 0;
        var duration = calculateDuration();
        var total = (psPrice + tvPrice) * duration;
        var psImageEl = getCardImage(selectedPS);
        var tvImageEl = tvValue !== "none" ? getCardImage(selectedTV) : null;
        var now = new Date();
        var bookingId =
            "IBG-PS-" +
            now.getFullYear() +
            String(now.getMonth() + 1).padStart(2, "0") +
            String(now.getDate()).padStart(2, "0") +
            "-" +
            String(Math.floor(100 + Math.random() * 900));

        var params = new URLSearchParams({
            bookingId: bookingId,
            ps: selectedPS.value,
            psPrice: String(psPrice),
            psImage: psImageEl ? psImageEl.getAttribute("src") || "" : "",
            tv: tvValue,
            tvPrice: String(tvPrice),
            tvImage: tvImageEl ? tvImageEl.getAttribute("src") || "" : "",
            pickupDate: bookingState.pickupISO,
            pickupTime: bookingState.pickupTime,
            returnDate: bookingState.returnISO,
            duration: String(duration),
            total: String(total)
        });

        window.location.href = "metode-pembayaran.html?" + params.toString();
    });

    /* =========================================================
       INISIALISASI
    ========================================================= */

    initializeDatePicker();
    initializeTimePicker();
    updateSummary();
});
