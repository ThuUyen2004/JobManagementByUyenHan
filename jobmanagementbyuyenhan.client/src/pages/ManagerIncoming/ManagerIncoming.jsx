import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ManagerIncoming = () => {
    const [tasks, setTasks] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const API_BASE = "https://localhost:7150";

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            const res = await axios.get(`${API_BASE}/api/ManagerIncoming`, {
                params: { managerId: user.userId }
            });
            setTasks(res.data);
        } catch (error) {
            console.error(error);
            toast.error("❌ Lỗi khi tải công việc từ Admin");
        }
    };


    const getStatusBadge = (status) => {
        const s = (status || "").toLowerCase();
        switch (s) {
            case "pending": return { text: "Chưa phân chia", className: "badge-warning" };
            case "in_progress": return { text: "Đang tiến hành", className: "badge-info" };
            case "completed": return { text: "Hoàn thành", className: "badge-success" };
            case "on_hold": return { text: "Tạm dừng", className: "badge-secondary" };
            case "not_assigned": return { text: "Chưa giao", className: "badge-dark" };
            case "nearly_done": return { text: "Gần xong", className: "badge-primary" };
            default: return { text: "Không rõ", className: "badge-light" };
        }
    };


    const handleView = (task) => {
        setSelectedTask(task);
        window.$("#viewModal").modal("show");
    };

    const handleAssign = (task) => handleView(task);
    const handleFollow = (task) => handleView(task);

    return (
        <>
            <ToastContainer />
            <div className="content-wrapper">
                <section className="content-header">
                    <div className="container-fluid">
                        <div className="row mb-2">
                            <div className="col-sm-6">
                                <h1>Công việc từ Admin</h1>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="content">
                    <div className="container-fluid">
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Danh sách công việc từ Admin</h3>
                            </div>
                            <div className="card-body">
                                <table className="table table-bordered table-hover">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Tên công việc</th>
                                            <th>Ngày bắt đầu</th>
                                            <th>Deadline</th>
                                            <th>Trạng thái</th>
                                            <th>Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tasks.length > 0 ? tasks.map((task, index) => {
                                            const badge = getStatusBadge(task.status);
                                            return (
                                                <tr key={task.taskId}>
                                                    <td>{index + 1}</td>
                                                    <td>{task.taskName}</td>
                                                    <td>{task.startDate?.split("T")[0] || "---"}</td>
                                                    <td>{task.dueDate?.split("T")[0] || "---"}</td>
                                                    <td><span className={`badge ${badge.className}`}>{badge.text}</span></td>
                                                    <td>
                                                        {task.status === "pending" ? (
                                                            <button className="btn btn-sm btn-primary" onClick={() => handleAssign(task)}>
                                                                <i className="fas fa-sitemap"></i> Phân chia
                                                            </button>
                                                        ) : task.status === "in_progress" ? (
                                                            <button className="btn btn-sm btn-success" onClick={() => handleFollow(task)}>
                                                                <i className="fas fa-chart-line"></i> Theo dõi
                                                            </button>
                                                        ) : task.status === "completed" ? (
                                                            <button className="btn btn-sm btn-secondary" onClick={() => handleView(task)}>
                                                                <i className="fas fa-eye"></i> Xem lại
                                                            </button>
                                                        ) : (
                                                            <button className="btn btn-sm btn-dark" onClick={() => handleView(task)}>
                                                                <i className="fas fa-ban"></i> Xem
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        }) : (
                                            <tr>
                                                <td colSpan="6" className="text-center">Không có công việc nào.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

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
                                    <li className="list-group-item"><strong>Mô tả:</strong> {selectedTask.description || "Không có mô tả"}</li>
                                    <li className="list-group-item"><strong>Ngày bắt đầu:</strong> {selectedTask.startDate?.split("T")[0]}</li>
                                    <li className="list-group-item"><strong>Deadline:</strong> {selectedTask.dueDate?.split("T")[0]}</li>
                                    <li className="list-group-item"><strong>Trạng thái:</strong> {getStatusBadge(selectedTask.status).text}</li>
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ManagerIncoming;
