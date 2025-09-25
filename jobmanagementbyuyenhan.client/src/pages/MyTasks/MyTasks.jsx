import React, { useEffect, useState } from "react";
import axios from "axios";
import "./TaskList.css";

const MyTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const API_BASE = "https://localhost:7150";

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const userId = localStorage.getItem("userId");
            if (!userId) {
                console.error("⚠️ Không tìm thấy userId trong localStorage.");
                return;
            }

            const response = await axios.get(`${API_BASE}/api/MyTasks/assigned-to/${userId}`);
            setTasks(response.data);
        } catch (error) {
            console.error("❌ Lỗi khi tải công việc:", error);
        }
    };

    const handleView = (task) => {
        setSelectedTask(task);
        window.$("#viewModal").modal("show");
    };

    const getStatusBadge = (progress) => {
        if (progress === 100) {
            return { className: "badge-success", text: "Hoàn thành" };
        } else if (progress >= 70) {
            return { className: "badge-primary", text: "Sắp hoàn thành" };
        } else if (progress >= 40) {
            return { className: "badge-warning", text: "Đang làm" };
        } else if (progress > 0) {
            return { className: "badge-orange", text: "Mới bắt đầu" };
        } else {
            return { className: "badge-danger", text: "Chưa bắt đầu" };
        }
    };

    // 🟡 Cảnh báo deadline
    const getDeadlineAlert = (task) => {
        if (!task.dueDate || task.progress === 100) return null;

        const dueDate = new Date(task.dueDate);
        const today = new Date();
        const timeDiff = dueDate - today;
        const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

        if (daysDiff < 0) {
            return <span className="text-danger">❗ Trễ hạn</span>;
        } else if (daysDiff <= 1) {
            return <span className="text-warning">⚠️ Sắp tới hạn</span>;
        } else {
            return null;
        }
    };

    const handleAssign = (task) => handleView(task);
    const handleFollow = (task) => handleView(task);

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <div className="container-fluid">
                    <div className="row mb-2">
                        <div className="col-sm-6">
                            <h1>Công việc của tôi</h1>
                        </div>
                        <div className="col-sm-6">
                            <ol className="breadcrumb float-sm-right">
                                <li className="breadcrumb-item"><a href="#">Trang chủ</a></li>
                                <li className="breadcrumb-item active">Công việc của tôi</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </section>

            <section className="content">
                <div className="container-fluid">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Danh sách công việc được giao</h3>
                        </div>
                        <div className="card-body">
                            <table className="table table-bordered table-hover">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Công việc</th>
                                        <th>Dự án</th>
                                        <th>Ngày bắt đầu</th>
                                        <th>Hạn hoàn thành</th>
                                        <th>Tiến độ</th>
                                        <th>Trạng thái</th>
                                        <th>Cảnh báo</th>
                                        <th>Hành động</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tasks.length > 0 ? (
                                        tasks.map((task, index) => {
                                            const badge = getStatusBadge(task.progress || 0);
                                            return (
                                                <tr key={task.taskId}>
                                                    <td>{index + 1}</td>
                                                    <td>{task.taskName}</td>
                                                    <td>{task.projectName || "Không có"}</td>
                                                    <td>{task.startDate?.split("T")[0]}</td>
                                                    <td>{task.dueDate?.split("T")[0]}</td>
                                                    <td>
                                                        <div className="progress progress-xs">
                                                            <div
                                                                className="progress-bar progress-bar-striped bg-info"
                                                                style={{ width: `${task.progress || 0}%` }}
                                                            ></div>
                                                        </div>
                                                        <small>{task.progress || 0}%</small>
                                                    </td>
                                                    <td>
                                                        <span className={`badge ${badge.className}`}>{badge.text}</span>
                                                    </td>
                                                    <td>{getDeadlineAlert(task)}</td>
                                                    <td>
                                                        {task.progress === 0 ? (
                                                            <button className="btn btn-sm btn-primary" onClick={() => handleAssign(task)}>
                                                                <i className="fas fa-sitemap"></i> Phân chia
                                                            </button>
                                                        ) : task.progress < 100 ? (
                                                            <button className="btn btn-sm btn-success" onClick={() => handleFollow(task)}>
                                                                <i className="fas fa-chart-line"></i> Theo dõi
                                                            </button>
                                                        ) : (
                                                            <button className="btn btn-sm btn-secondary" onClick={() => handleView(task)}>
                                                                <i className="fas fa-eye"></i> Xem lại
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="9" className="text-center">Không có công việc nào.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {/* Modal xem chi tiết */}
            <div className="modal fade" id="viewModal" tabIndex="-1" role="dialog">
                <div className="modal-dialog" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Chi tiết công việc</h5>
                            <button type="button" className="close" data-dismiss="modal">
                                <span>&times;</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            {selectedTask && (
                                <ul className="list-group">
                                    <li className="list-group-item"><strong>Tên công việc:</strong> {selectedTask.taskName}</li>
                                    <li className="list-group-item"><strong>Mô tả dự án:</strong> {selectedTask.projectDescription || "Không có mô tả dự án"}</li>
                                    <li className="list-group-item"><strong>Ngày bắt đầu:</strong> {selectedTask.startDate?.split("T")[0]}</li>
                                    <li className="list-group-item"><strong>Deadline:</strong> {selectedTask.dueDate?.split("T")[0]}</li>
                                    <li className="list-group-item"><strong>Tiến độ:</strong> {selectedTask.progress || 0}%</li>
                                    <li className="list-group-item">
                                        <strong>Trạng thái:</strong> {getStatusBadge(selectedTask.progress || 0).text}
                                    </li>
                                    <li className="list-group-item">
                                        <strong>Cảnh báo:</strong> {getDeadlineAlert(selectedTask)}
                                    </li>
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyTasks;
