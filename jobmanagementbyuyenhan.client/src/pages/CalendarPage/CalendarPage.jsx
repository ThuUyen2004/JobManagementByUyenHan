import React, { useEffect } from "react";

const CalendarPage = () => {
    useEffect(() => {
        const loadCalendar = async () => {
            const userId = localStorage.getItem("userId"); // 👈 ID người đang đăng nhập

            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = "https://cdn.jsdelivr.net/npm/fullcalendar@5.11.5/main.min.css";
            document.head.appendChild(link);

            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/npm/fullcalendar@5.11.5/main.min.js";
            script.async = true;
            script.onload = async () => {
                // 👉 Đổi API từ CalendarViews sang Tasks
                const res = await fetch(`https://localhost:7150/api/Tasks/assigned/${userId}`);
                const data = await res.json();
                console.log("API calendar data:", data);

                // 👉 Đổi cách map để hiển thị đúng task
                const events = data.map(item => ({
                    title: item.taskName,
                    start: item.startDate,
                    end: item.dueDate,
                    allDay: true
                }));

                const calendarEl = document.getElementById("calendar");
                if (calendarEl && window.FullCalendar) {
                    const calendar = new window.FullCalendar.Calendar(calendarEl, {
                        initialView: "dayGridMonth",
                        locale: "vi",
                        events: events
                    });
                    calendar.render();
                }
            };

            document.body.appendChild(script);
        };

        loadCalendar();
    }, []);

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <h1>Lịch công việc cá nhân</h1>
            </section>
            <section className="content">
                <div className="card">
                    <div className="card-body">
                        <div id="calendar"></div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default CalendarPage;
