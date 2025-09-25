import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

const DepartmentReport = () => {
    const barChartRef = useRef(null);
    const pieChartRef = useRef(null);
    const barChartInstance = useRef(null);
    const pieChartInstance = useRef(null);

    useEffect(() => {
        if (barChartInstance.current) barChartInstance.current.destroy();
        if (pieChartInstance.current) pieChartInstance.current.destroy();

        // Biểu đồ cột
        barChartInstance.current = new Chart(barChartRef.current, {
            type: 'bar',
            data: {
                labels: ['Marketing', 'Kinh doanh'],
                datasets: [
                    {
                        label: 'Đã hoàn thành',
                        data: [12, 8],
                        backgroundColor: '#28a745'
                    },
                    {
                        label: 'Đang xử lý',
                        data: [6, 5],
                        backgroundColor: '#ffc107'
                    },
                    {
                        label: 'Chưa bắt đầu',
                        data: [2, 2],
                        backgroundColor: '#dc3545'
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'top' }
                }
            }
        });

        // Biểu đồ tròn
        pieChartInstance.current = new Chart(pieChartRef.current, {
            type: 'pie',
            data: {
                labels: ['Marketing', 'Kinh doanh'],
                datasets: [{
                    label: 'Tổng task',
                    data: [20, 15],
                    backgroundColor: ['#007bff', '#17a2b8']
                }]
            },
            options: {
                responsive: true
            }
        });

        return () => {
            if (barChartInstance.current) barChartInstance.current.destroy();
            if (pieChartInstance.current) pieChartInstance.current.destroy();
        };
    }, []);

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <div className="container-fluid">
                    <div className="row mb-2">
                        <div className="col-sm-6">
                            <h1>Báo cáo phòng ban</h1>
                        </div>
                        <div className="col-sm-6">
                            <ol className="breadcrumb float-sm-right">
                                <li className="breadcrumb-item"><a href="#">Trang chủ</a></li>
                                <li className="breadcrumb-item active">Báo cáo phòng ban</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </section>

            <section className="content">
                <div className="container-fluid">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Tổng quan công việc theo phòng</h3>
                        </div>
                        <div className="card-body">
                            <div className="row">
                                <div className="col-md-6">
                                    <canvas ref={barChartRef}></canvas>
                                </div>
                                <div className="col-md-6">
                                    <canvas ref={pieChartRef}></canvas>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Danh sách công việc theo phòng</h3>
                        </div>
                        <div className="card-body">
                            <table className="table table-bordered table-hover">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Phòng ban</th>
                                        <th>Số công việc</th>
                                        <th>Đã hoàn thành</th>
                                        <th>Đang xử lý</th>
                                        <th>Chưa bắt đầu</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>1</td>
                                        <td>Marketing</td>
                                        <td>20</td>
                                        <td>12</td>
                                        <td>6</td>
                                        <td>2</td>
                                    </tr>
                                    <tr>
                                        <td>2</td>
                                        <td>Kinh doanh</td>
                                        <td>15</td>
                                        <td>8</td>
                                        <td>5</td>
                                        <td>2</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default DepartmentReport;
