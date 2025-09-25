import React, { useEffect, useState } from "react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import * as bootstrap from "bootstrap";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const MyProgress = () => {
    const [tasks, setTasks] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const API_BASE = "https://localhost:7150";

    useEffect(() => {
        const fetchTasks = async () => {
            const userId = localStorage.getItem("userId");
            try {
                const res = await axios.get(`${API_BASE}/api/MyProgress/User/${userId}`);
                setTasks(res.data);
            } catch (err) {
                console.error("Lỗi khi tải công việc:", err);
                toast.error("❌ Không thể tải dữ liệu công việc");
            }
        };
        fetchTasks();
    }, []);

    const handleEditProgress = (task) => {
        setSelectedTask({ ...task });
        const modal = new bootstrap.Modal(document.getElementById("editModal"));
        modal.show();
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        let newValue = value;

        if (name === "progress") {
            const progress = parseInt(value);
            let status = "";
            const isAssignedUserLocked = selectedTask?.assignedTo?.isLocked;

            if (isAssignedUserLocked) {
                status = "on_hold";
            } else if (progress === 100) {
                status = "completed";
            } else if (progress >= 70) {
                status = "nearly_done";
            } else if (progress >= 40) {
                status = "in_progress";
            } else if (progress > 0) {
                status = "just_started";
            } else {
                status = "not_started";
            }

            setSelectedTask(prev => ({
                ...prev,
                progress: progress,
                status: status
            }));
        } else {
            setSelectedTask(prev => ({
                ...prev,
                [name]: newValue
            }));
        }
    };

    const handleSave = async () => {
        try {
            await axios.put(`${API_BASE}/api/MyProgress/${selectedTask.taskId}`, selectedTask);
            const updatedTasks = tasks.map(t => t.taskId === selectedTask.taskId ? selectedTask : t);
            setTasks(updatedTasks);

            const modal = bootstrap.Modal.getInstance(document.getElementById("editModal"));
            modal.hide();

            toast.success("✅ Cập nhật tiến độ thành công!", {
                position: "top-right",
                autoClose: 5000,
            });
        } catch (err) {
            console.error("Lỗi khi lưu công việc:", err);
            toast.error("❌ Lỗi khi lưu công việc");
        }
    };

    const getProgressBarClass = (progress) => {
        if (progress === 100) return "bg-success";
        if (progress >= 70) return "bg-primary";
        if (progress >= 40) return "bg-warning";
        if (progress > 0) return "bg-orange";
        return "bg-danger";
    };

    const getStatusBadge = (progress) => {
        if (progress === 100) {
            return <span className="badge badge-success">Hoàn thành</span>;
        } else if (progress >= 70) {
            return <span className="badge badge-primary">Sắp hoàn thành</span>;
        } else if (progress >= 40) {
            return <span className="badge badge-warning">Đang làm</span>;
        } else if (progress > 0) {
            return <span className="badge badge-orange" style={{ backgroundColor: "#fd7e14", color: "#fff" }}>Mới bắt đầu</span>;
        } else {
            return <span className="badge badge-danger">Chưa bắt đầu</span>;
        }
    };

    const getDeadlineWarning = (dueDate, progress) => {
        if (!dueDate || progress === 100) return null;

        const deadline = new Date(dueDate);
        const today = new Date();
        const diffDays = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            return <span className="badge bg-danger">⚠ Trễ hạn</span>;
        } else if (diffDays <= 1) {
            return <span className="badge bg-warning text-dark">⏳ Sắp tới hạn</span>;
        } else {
            return null;
        }
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <div className="container-fluid">
                    <div className="row mb-2">
                        <div className="col-sm-6">
                            <h1>Tiến độ công việc cá nhân</h1>
                        </div>
                        <div className="col-sm-6">
                            <ol className="breadcrumb float-sm-right">
                                <li className="breadcrumb-item"><a href="#">Trang chủ</a></li>
                                <li className="breadcrumb-item active">Tiến độ</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </section>

            <section className="content">
                <div className="container-fluid">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Tiến độ công việc của bạn</h3>
                        </div>
                        <div className="card-body">
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Tên công việc</th>
                                        <th>Tiến độ</th>
                                        <th>Ngày bắt đầu</th>
                                        <th>Deadline</th>
                                        <th>Trạng thái</th>
                                        <th>Cảnh báo</th>
                                        <th>Hành động</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tasks.length > 0 ? (
                                        tasks.map((task, index) => (
                                            <tr key={task.taskId}>
                                                <td>{index + 1}</td>
                                                <td>{task.taskName}</td>
                                                <td>
                                                    <div className="progress progress-sm">
                                                        <div
                                                            className={`progress-bar ${getProgressBarClass(task.progress || 0)}`}
                                                            style={{ width: `${task.progress || 0}%` }}
                                                        ></div>
                                                    </div>
                                                    <small>{task.progress || 0}%</small>
                                                </td>
                                                <td>{task.startDate || "Chưa có"}</td>
                                                <td>{task.dueDate || "Chưa có"}</td>
                                                <td>{getStatusBadge(task.progress || 0)}</td>
                                                <td>{getDeadlineWarning(task.dueDate, task.progress)}</td>
                                                <td>
                                                    <button
                                                        className="btn btn-sm btn-primary"
                                                        onClick={() => handleEditProgress(task)}
                                                    >
                                                        Cập nhật tiến độ
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="text-center">Không có công việc nào.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {/* MODAL CẬP NHẬT TIẾN ĐỘ */}
            <div className="modal fade" id="editModal" tabIndex="-1" aria-labelledby="editModalLabel" aria-hidden="true">
                <div className="modal-dialog">
                    <div className="modal-content">
                        {selectedTask && (
                            <>
                                <div className="modal-header">
                                    <h5 className="modal-title" id="editModalLabel">Chỉnh sửa tiến độ</h5>
                                    <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Đóng"></button>
                                </div>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="form-label">Tên công việc</label>
                                        <input type="text" className="form-control" value={selectedTask.taskName} disabled />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Tiến độ (%)</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            name="progress"
                                            value={selectedTask.progress || 0}
                                            onChange={handleChange}
                                            min="0"
                                            max="100"
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Trạng thái</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={getStatusBadge(selectedTask.progress).props.children}
                                            disabled
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Hủy</button>
                                    <button type="button" className="btn btn-primary" onClick={handleSave}>Lưu thay đổi</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Toast Container */}
            <ToastContainer />
        </div>
    );
};

export default MyProgress;
