import React, { useEffect, useRef } from "react";
import axios from "axios";
import Chart from "chart.js/auto";

const Reports = () => {
    const deptChartRef = useRef(null);
    const statusChartRef = useRef(null);
    const monthlyChartRef = useRef(null);
    const deptStatusChartRef = useRef(null);

    const resetCanvas = (id) => {
        const canvas = document.getElementById(id);
        const parent = canvas.parentElement;
        parent.removeChild(canvas);
        const newCanvas = document.createElement("canvas");
        newCanvas.id = id;
        newCanvas.height = 200;
        parent.appendChild(newCanvas);
    };

    const renderDeptChart = (data) => {
        console.log("📊 DỮ LIỆU renderDeptChart:", data);

        if (!data || !Array.isArray(data)) return;

        // Reset canvas trước
        resetCanvas("deptChart");

        const canvas = document.getElementById("deptChart");
        if (!canvas) {
            console.error("❌ Không tìm thấy thẻ canvas với id 'deptChart'");
            return;
        }

        const ctx = canvas.getContext("2d");
        if (!ctx) {
            console.error("❌ Không thể lấy context của canvas");
            return;
        }

        const mapStatusVi = {
            "completed": "Đã hoàn thành",
            "on_hold": "Tạm dừng",
            "pending": "Chưa bắt đầu",
            "in_progress": "Đang xử lý"
        };

        const colors = {
            "completed": "#4CAF50",
            "on_hold": "#9E9E9E",
            "pending": "#F44336",
            "in_progress": "#FFC107"
        };

        const departments = [...new Set(data.map(d => d.department))];
        const allStatuses = ["completed", "in_progress", "on_hold", "pending"];

        const normalizedData = [];

        departments.forEach(department => {
            allStatuses.forEach(status => {
                const match = data.find(
                    item => item.department === department && item.status === status
                );
                normalizedData.push({
                    department,
                    status,
                    count: match ? match.count : 0
                });
            });
        });

        const datasets = allStatuses.map(status => ({
            label: mapStatusVi[status],
            backgroundColor: colors[status],
            data: departments.map(department => {
                const item = normalizedData.find(
                    d => d.department === department && d.status === status
                );
                return item ? item.count : 0;
            })
        }));

        deptChartRef.current = new Chart(ctx, {
            type: "bar",
            data: {
                labels: departments,
                datasets
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: "Thống kê theo phòng ban và trạng thái công việc"
                    },
                    legend: {
                        position: "top"
                    }
                },
                scales: {
                    x: { stacked: false },
                    y: { stacked: false, beginAtZero: true }
                }
            }
        });
    };




    const renderStatusChart = (data) => {
        if (!data || !Array.isArray(data)) return;

        resetCanvas("statusChart");
        const ctx = document.getElementById("statusChart").getContext("2d");

        statusChartRef.current = new Chart(ctx, {
            type: "pie",
            data: {
                labels: data.map(d => d.status),
                datasets: [{
                    label: "Công việc theo trạng thái",
                    data: data.map(d => d.count),
                    backgroundColor: ["#4CAF50", "#FFC107", "#F44336", "#9C27B0"]
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    };

    const renderMonthlyChart = (data) => {
        if (!data || !Array.isArray(data)) return;

        resetCanvas("monthlyChart");
        const ctx = document.getElementById("monthlyChart").getContext("2d");

        monthlyChartRef.current = new Chart(ctx, {
            type: "line",
            data: {
                labels: data.map(d => d.month),
                datasets: [{
                    label: "Số công việc",
                    data: data.map(d => d.count),
                    borderColor: "rgba(255, 99, 132, 1)",
                    backgroundColor: "rgba(255, 99, 132, 0.2)",
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } }
            }
        });
    };

    const renderDeptStatusChart = (data) => {
        if (!data || !Array.isArray(data)) return;

        resetCanvas("deptStatusChart");
        const ctx = document.getElementById("deptStatusChart").getContext("2d");

        const mapStatusVi = {
            "completed": "Đã hoàn thành",
            "in_progress": "Đang xử lý",
            "pending": "Chưa bắt đầu",
            "on_hold": "Tạm dừng",
            "overdue": "Quá hạn"
        };

        const colors = {
            "Đã hoàn thành": "#4CAF50",
            "Đang xử lý": "#FFC107",
            "Chưa bắt đầu": "#F44336",
            "Tạm dừng": "#9E9E9E",
            "Quá hạn": "#9C27B0"
        };

        const departments = [...new Set(data.map(d => d.department))];
        const statuses = [...new Set(data.map(d => d.status))];

        const datasets = statuses.map(status => {
            const viStatus = mapStatusVi[status] || status;
            return {
                label: viStatus,
                data: departments.map(dep => {
                    const found = data.find(d => d.department === dep && d.status === status);
                    return found ? found.count : 0;
                }),
                backgroundColor: colors[viStatus] || "#ccc"
            };
        });

        deptStatusChartRef.current = new Chart(ctx, {
            type: "bar",
            data: {
                labels: departments,
                datasets
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: "Chi tiết công việc theo phòng ban và trạng thái"
                    },
                    legend: {
                        position: "bottom"
                    }
                },
                scales: {
                    x: {
                        stacked: false // cột dọc nên không stack ngang
                    },
                    y: {
                        stacked: false,
                        beginAtZero: true
                    }
                }
            }

        });
    };


    useEffect(() => {
        const fetchStats = async () => {
            const role = localStorage.getItem("role");
            const userIdRaw = localStorage.getItem("userId");
            const userId = parseInt(userIdRaw);

            if (!role || isNaN(userId)) {
                console.error("⚠️ Thiếu hoặc sai role/userId:", { role, userIdRaw });
                return;
            }


            try {
                const summaryResponse = await axios.get(
                    `https://localhost:7150/api/reports/report-summary?userId=${userId}&role=${role}`
                );
                renderStatusChart(summaryResponse.data);

                if (role === "Admin" || role === "Manager") {
                    const fullStats = await axios.get(
                        `https://localhost:7150/api/reports/statistics?userId=${userId}&role=${role}`
                    );
                    const fullData = fullStats.data;

                    renderDeptChart(fullData.tasksByDepartmentAndStatus);
                    renderMonthlyChart(fullData.tasksByMonth);
                    renderDeptStatusChart(fullData.tasksByDepartmentAndStatus);
                }
            } catch (error) {
                console.error("❌ Lỗi khi tải thống kê:", error.response?.data || error.message);
            }
        };

        fetchStats();
    }, []);




    const role = localStorage.getItem("role");

    return (
        <div className="content-wrapper">
            <div className="container mt-5">
                <h2 className="text-center mb-4">Báo cáo thống kê công việc</h2>
                <div className="row">
                    <div className="col-md-6">
                        <div className="card">
                            <div className="card-header"><h3>Trạng thái công việc</h3></div>
                            <div className="card-body">
                                <canvas id="statusChart" height="200"></canvas>
                            </div>
                        </div>
                    </div>

                    {(role === "Admin" || role === "Manager") && (
                        <>
                            <div className="col-md-6">
                                <div className="card">
                                    <div className="card-header"><h3>Thống kê theo phòng ban</h3></div>
                                    <div className="card-body">
                                        <canvas id="deptChart" height="200"></canvas>
                                    </div>
                                </div>
                            </div>

                            <div className="col-md-6 mt-4">
                                <div className="card">
                                    <div className="card-header"><h3>Công việc theo tháng</h3></div>
                                    <div className="card-body">
                                        <canvas id="monthlyChart" height="200"></canvas>
                                    </div>
                                </div>
                            </div>

                            <div className="col-md-6 mt-4">
                                <div className="card">
                                    <div className="card-header"><h3>Trạng thái theo phòng ban</h3></div>
                                    <div className="card-body">
                                        <canvas id="deptStatusChart" height="200"></canvas>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                </div>
            </div>
        </div>
    );
};

export default Reports;
