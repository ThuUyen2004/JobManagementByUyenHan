// Các phần import giữ nguyên
import React, { useEffect, useState } from "react";
import axios from "axios";

const Progress = () => {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);

    const API_BASE = "https://localhost:7150/api/Tasks/subtasks/manager";

    useEffect(() => {
        fetchTasks();
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            const res = await axios.get(`https://localhost:7150/api/ManagerSubtasks/GetEmployeesByManager/${user.userId}`);
            const filteredUsers = res.data.filter(u => u.role !== "Manager");
            setUsers(filteredUsers);
        } catch (err) {
            console.error("Lỗi khi tải danh sách nhân viên:", err);
        }
    };

    const fetchTasks = async () => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            const response = await axios.get(`${API_BASE}/${user.userId}`);
            setTasks(response.data);
        } catch (error) {
            console.error("Lỗi khi tải danh sách công việc:", error);
        }
    };

    const handleView = (task) => {
        setSelectedTask(task);
        const modal = new window.bootstrap.Modal(document.getElementById("viewModal"));
        modal.show();
    };

    const getProgressBarClass = (progress) => {
        if (progress === 100) return "bg-success";
        if (progress >= 70) return "bg-primary";
        if (progress >= 40) return "bg-warning";
        if (progress > 0) return "bg-orange";
        return "bg-danger";
    };

    const getStatusBadge = (task) => {
        const progress = task.progress || 0;

        if (progress === 100) {
            return <span className="badge badge-success">Hoàn thành</span>;
        }

        if (progress >= 70) {
            return <span className="badge badge-primary">Sắp hoàn thành</span>;
        }

        if (progress >= 40) {
            return <span className="badge badge-warning">Đang làm</span>;
        }

        if (progress > 0) {
            return <span className="badge badge-orange" style={{ backgroundColor: "#fd7e14", color: "#fff" }}>Mới bắt đầu</span>;
        }

        return <span className="badge badge-danger">Chưa bắt đầu</span>;
    };

    const getWarningLevel = (task) => {
        const progress = task.progress || 0;
        const deadline = new Date(task.dueDate);
        const today = new Date();
        const timeDiff = deadline - today;
        const daysLeft = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

        if (progress === 100) {
            return <span className="badge badge-success">✔️ Không có</span>;
        }

        if (daysLeft < 0) {
            return <span className="badge badge-danger">❌ Trễ hạn</span>;
        }

        if (daysLeft <= 2) {
            return <span className="badge badge-warning">⚠️ Sắp tới hạn</span>;
        }

        return <span className="badge badge-secondary">✔️ Không có</span>;
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <div className="container-fluid">
                    <div className="row mb-2">
                        <div className="col-sm-6">
                            <h1>Tiến độ công việc</h1>
                        </div>
                    </div>
                </div>
            </section>

            <section className="content">
                <div className="container-fluid">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Theo dõi tiến độ công việc nhỏ được giao</h3>
                        </div>
                        <div className="card-body">
                            <table className="table table-bordered table-hover">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Tên công việc nhỏ</th>
                                        <th>Người thực hiện</th>
                                        <th>Ngày bắt đầu</th>
                                        <th>Deadline</th>
                                        <th>Tiến độ (%)</th>
                                        <th>Trạng thái</th>
                                        <th>Mức độ cảnh báo</th>
                                        <th>Hành động</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tasks.length > 0 ? (
                                        tasks.map((task, index) => (
                                            <tr key={task.taskId}>
                                                <td>{index + 1}</td>
                                                <td>{task.taskName}</td>
                                                <td>{users.find(u => u.userId === task.assignedTo)?.fullName || "Không rõ"}</td>
                                                <td>{task.startDate?.split("T")[0]}</td>
                                                <td>{task.dueDate?.split("T")[0]}</td>
                                                <td>
                                                    <div className="progress progress-xs">
                                                        <div
                                                            className={`progress-bar ${getProgressBarClass(task.progress || 0)}`}
                                                            style={{ width: `${task.progress || 0}%` }}
                                                        ></div>
                                                    </div>
                                                    <small>{task.progress || 0}%</small>
                                                </td>
                                                <td>{getStatusBadge(task)}</td>
                                                <td>{getWarningLevel(task)}</td>
                                                <td>
                                                    {task.progress === 100 ? (
                                                        <button className="btn btn-sm btn-secondary" disabled>
                                                            <i className="fas fa-check"></i>
                                                        </button>
                                                    ) : (
                                                        <button className="btn btn-sm btn-primary" onClick={() => handleView(task)}>
                                                            <i className="fas fa-edit"></i> Cập nhật
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="9" className="text-center">Không có dữ liệu</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {/* Modal chi tiết */}
            <div className="modal fade" id="viewModal" tabIndex="-1">
                <div className="modal-dialog">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Chi tiết công việc</h5>
                            <button type="button" className="close" data-bs-dismiss="modal">
                                <span>&times;</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            {selectedTask && (
                                <ul className="list-group">
                                    <li className="list-group-item"><strong>Tên:</strong> {selectedTask.taskName}</li>
                                    <li className="list-group-item"><strong>Người thực hiện:</strong> {
                                        users.find(u => u.userId === selectedTask.assignedTo)?.fullName || "Không rõ"
                                    }</li>
                                    <li className="list-group-item"><strong>Bắt đầu:</strong> {selectedTask.startDate?.split("T")[0]}</li>
                                    <li className="list-group-item"><strong>Deadline:</strong> {selectedTask.dueDate?.split("T")[0]}</li>
                                    <li className="list-group-item"><strong>Tiến độ:</strong> {selectedTask.progress}%</li>
                                    <li className="list-group-item"><strong>Trạng thái:</strong> {getStatusBadge(selectedTask)}</li>
                                    <li className="list-group-item"><strong>Mức độ cảnh báo:</strong> {getWarningLevel(selectedTask)}</li>
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Progress;
