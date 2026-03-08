// A simple JSON object containing the calendar event data.
// In a real application, you would typically fetch this from an API endpoint.
const ical_data = {
    "1418fb94e984-d5ebd45bf3476b17074bc6cb116495be@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2025-09-06T04:00:00.000Z",
        "datetype": "date",
        "end": "2025-09-07T04:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-d5ebd45bf3476b17074bc6cb116495be@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMFXQZFQZQ\nPhone Number (Last 4 Digits): 2509"
    },
    "1418fb94e984-794d69aaa8230274f2437fe1790b3536@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2025-09-12T04:00:00.000Z",
        "datetype": "date",
        "end": "2025-09-15T04:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-794d69aaa8230274f2437fe1790b3536@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HM8EH3ZQKJ\nPhone Number (Last 4 Digits): 6690"
    },
    "1418fb94e984-dbf7af122c895f828db9880cf9f34346@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2025-09-17T04:00:00.000Z",
        "datetype": "date",
        "end": "2025-09-22T04:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-dbf7af122c895f828db9880cf9f34346@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HM55JZK93C\nPhone Number (Last 4 Digits): 7931"
    },
    "1418fb94e984-35512e76c200741e29d8c1a7eab6d217@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2025-09-26T04:00:00.000Z",
        "datetype": "date",
        "end": "2025-09-29T04:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-35512e76c200741e29d8c1a7eab6d217@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMCMD8DKTC\nPhone Number (Last 4 Digits): 3417"
    },
    "1418fb94e984-b1443ff64f3d7d3436c3481a64d6d25d@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2025-10-01T04:00:00.000Z",
        "datetype": "date",
        "end": "2025-10-06T04:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-b1443ff64f3d7d3436c3481a64d6d25d@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMBECS8J9S\nPhone Number (Last 4 Digits): 2619"
    },
    "1418fb94e984-c2d6325b77b197ebeaf988b081430e87@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2025-10-09T04:00:00.000Z",
        "datetype": "date",
        "end": "2025-10-14T04:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-c2d6325b77b197ebeaf988b081430e87@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMRJQ95FQA\nPhone Number (Last 4 Digits): 9270"
    },
    "1418fb94e984-a490665977ff4cd30f00d440bea92fe0@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2025-11-24T05:00:00.000Z",
        "datetype": "date",
        "end": "2025-11-26T05:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-a490665977ff4cd30f00d440bea92fe0@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMZ5D8ZMWR\nPhone Number (Last 4 Digits): 3215"
    },
    "1418fb94e984-daa794b32ca2facf704728b0ef27decc@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2025-11-26T05:00:00.000Z",
        "datetype": "date",
        "end": "2025-11-30T05:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-daa794b32ca2facf704728b0ef27decc@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMF3JNMQPS\nPhone Number (Last 4 Digits): 2211"
    },
    "1418fb94e984-545c4c2d4ca6869be2184d653962f829@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2025-12-20T05:00:00.000Z",
        "datetype": "date",
        "end": "2025-12-26T05:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-545c4c2d4ca6869be2184d653962f829@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMDN8D2E24\nPhone Number (Last 4 Digits): 8810"
    },
    "1418fb94e984-67ec1653a344c88a1ef68bca4f7ed8b8@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2025-12-26T05:00:00.000Z",
        "datetype": "date",
        "end": "2025-12-28T05:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-67ec1653a344c88a1ef68bca4f7ed8b8@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMJKJE5W2T\nPhone Number (Last 4 Digits): 1218"
    },
    "1418fb94e984-2a9bce7649cd561297322e9e9e953ff7@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2025-12-28T05:00:00.000Z",
        "datetype": "date",
        "end": "2026-01-01T05:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-2a9bce7649cd561297322e9e9e953ff7@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HM3E2CXEZ5\nPhone Number (Last 4 Digits): 4055"
    },
    "1418fb94e984-103585368364589375f567cc25ada95b@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2026-01-31T05:00:00.000Z",
        "datetype": "date",
        "end": "2026-02-02T05:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-103585368364589375f567cc25ada95b@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMYK42TAXP\nPhone Number (Last 4 Digits): 0473"
    },
    "1418fb94e984-14c2fafd33197b6df402a77f5850b1e1@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2026-03-28T04:00:00.000Z",
        "datetype": "date",
        "end": "2026-03-30T04:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-14c2fafd33197b6df402a77f5850b1e1@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMKEK9MSWW\nPhone Number (Last 4 Digits): 9577"
    },
    "1418fb94e984-15bd28bb6c989da7c09020f3ba240209@airbnb.com": {
        "type": "VEVENT",
        "params": [],
        "dtstamp": "2025-09-06T07:04:23.000Z",
        "start": "2026-04-08T04:00:00.000Z",
        "datetype": "date",
        "end": "2026-04-13T04:00:00.000Z",
        "summary": "Reserved",
        "uid": "1418fb94e984-15bd28bb6c989da7c09020f3ba240209@airbnb.com",
        "description": "Reservation URL: https://www.airbnb.com/hosting/reservations/details/HMRT9ZJXWK\nPhone Number (Last 4 Digits): 3371"
    },
    "vcalendar": {
        "type": "VCALENDAR",
        "prodid": "-//Airbnb Inc//Hosting Calendar 1.0//EN",
        "calscale": "GREGORIAN",
        "version": "2.0"
    }
};

const calendarContainer = document.getElementById('calendar-grid');
const monthYearDisplay = document.getElementById('month-year');
const prevBtn = document.getElementById('prev-month');
const nextBtn = document.getElementById('next-month');
const today = new Date();
let currentMonth = today.getMonth();
let currentYear = today.getFullYear();
const bookedDates = new Set();

// Function to process JSON data and populate bookedDates Set
function processBookings() {
    for (const key in ical_data) {
        const event = ical_data[key];
        if (event.type === "VEVENT" && event.start && event.end) {
            const startDate = new Date(event.start);
            const endDate = new Date(event.end);
            let currentDate = new Date(startDate);
            // Iterate from start date to end date
            while (currentDate < endDate) {
                // Format the date as 'YYYY-MM-DD' to use as a key in the Set
                bookedDates.add(currentDate.toISOString().slice(0, 10));
                currentDate.setDate(currentDate.getDate() + 1);
            }
        }
    }
}

// Function to generate the calendar grid
function renderCalendar(month, year) {
    calendarContainer.innerHTML = '';
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const lastDayPreviousMonth = new Date(year, month, 0);

    const firstDayIndex = firstDay.getDay(); // 0 for Sunday, 1 for Monday
    const lastDayDate = lastDay.getDate();
    const lastDayPreviousDate = lastDayPreviousMonth.getDate();

    // Set month and year display
    const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });
    monthYearDisplay.textContent = `${monthName} ${year}`;

    // Add empty cells for the days before the first day of the month
    for (let i = 0; i < firstDayIndex; i++) {
        const prevDay = lastDayPreviousDate - (firstDayIndex - i) + 1;
        const emptyCell = document.createElement('div');
        emptyCell.classList.add('day', 'other-month');
        emptyCell.textContent = prevDay;
        calendarContainer.appendChild(emptyCell);
    }

    // Add cells for the days of the current month
    for (let day = 1; day <= lastDayDate; day++) {
        const dayCell = document.createElement('div');
        dayCell.classList.add('day');
        dayCell.textContent = day;

        // Check if the date is booked
        const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        if (bookedDates.has(dateKey)) {
            dayCell.classList.add('booked');
        }

        calendarContainer.appendChild(dayCell);
    }
}

// Event listeners for navigation buttons
prevBtn.addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar(currentMonth, currentYear);
});

nextBtn.addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar(currentMonth, currentYear);
});

// // Initial setup
document.addEventListener('DOMContentLoaded', () => {
    processBookings();
    renderCalendar(currentMonth, currentYear);
});