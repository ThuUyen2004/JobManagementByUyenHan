import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AdminTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [formTask, setFormTask] = useState({
        taskName: "",
        description: "",
        assignedTo: "",
        projectId: "",
        startDate: "",
        dueDate: "",
        status: "pending"
    });
    const [editingId, setEditingId] = useState(null);

    const API_BASE = "https://localhost:7150";

    useEffect(() => {
        fetchTasks();
        fetchUsers();
        fetchProjects();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await axios.get(`${API_BASE}/api/Tasks`);
            setTasks(res.data);
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi khi tải công việc");
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await axios.get(`${API_BASE}/api/Users`);
            setUsers(res.data);
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi khi tải người dùng");
        }
    };

    const fetchProjects = async () => {
        try {
            const res = await axios.get(`${API_BASE}/api/Projects`);
            setProjects(res.data);
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi khi tải danh sách dự án");
        }
    };

    const handleInput = (e) => {
        const { name, value } = e.target;
        setFormTask({ ...formTask, [name]: value });
    };
    const getStatusBadge = (status) => {
        const s = (status || "").toLowerCase();
        switch (s) {
            case "pending":
                return { text: "Chưa bắt đầu", className: "badge-primary" };
            case "in_progress":
                return { text: "Đang tiến hành", className: "badge-warning" };
            case "completed":
                return { text: "Hoàn thành", className: "badge-success" };
            case "on_hold":
                return { text: "Tạm dừng", className: "badge-secondary" };
            case "not_assigned":
                return { text: "Chưa giao", className: "badge-dark" };
            case "nearly_done":
                return { text: "Gần xong", className: "badge-info" };
            default:
                return { text: "Không rõ", className: "badge-light" };
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const newTask = { ...formTask };
            if (editingId) {
                await axios.put(`${API_BASE}/api/Tasks/${editingId}`, { ...newTask, taskId: editingId });
                toast.success("✅ Cập nhật công việc thành công");
            } else {
                await axios.post(`${API_BASE}/api/Tasks`, newTask);
                toast.success("✅ Thêm công việc thành công");
            }
            fetchTasks();
            setFormTask({
                taskName: "", description: "", assignedTo: "", projectId: "",
                startDate: "", dueDate: "", status: "pending"
            });
            setEditingId(null);
            window.$("#addTaskModal").modal("hide");
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi khi lưu công việc");
        }
    };
    const getDeadlineWarning = (task) => {
        const today = new Date();
        const due = task.dueDate ? new Date(task.dueDate) : null;

        if (!due) return "❓ Chưa có deadline";

        const diff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

        if (task.progress === 100) return "✅ Hoàn thành";
        if (diff < 0) return "❌ Trễ hạn";
        if (diff <= 1) return "⚠️ Sắp tới hạn";
        return "🟢 Còn thời gian";
    };

    

    const handleEdit = (task) => {
        setEditingId(task.taskId);
        setFormTask({
            taskName: task.taskName || "",
            description: task.description || "",
            assignedTo: task.assignedTo || "",
            projectId: task.projectId || "",
            startDate: task.startDate || "",
            dueDate: task.dueDate?.split("T")[0] || "",
            status: task.status || "pending"
        });
        window.$("#addTaskModal").modal("show");
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xóa công việc này?")) return;
        try {
            await axios.delete(`${API_BASE}/api/Tasks/${id}`);
            toast.success("🗑️ Xóa công việc thành công");
            fetchTasks();
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi khi xóa công việc");
        }
    };

    return (
        <>
            <ToastContainer />
            <div className="content-wrapper">
                <section className="content-header">
                    <div className="container-fluid">
                        <div className="row mb-2">
                            <div className="col-sm-6">
                                <h1>Danh sách công việc theo dự án</h1>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="content">
                    <div className="container-fluid">
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Công việc của dự án</h3>
                                <button className="btn btn-primary float-right" data-toggle="modal" data-target="#addTaskModal" onClick={() => {
                                    setFormTask({ taskName: "", description: "", assignedTo: "", projectId: "", startDate: "", dueDate: "", status: "pending" });
                                    setEditingId(null);
                                }}>
                                    <i className="fas fa-plus"></i> Thêm công việc
                                </button>
                            </div>
                            <div className="card-body">
                                <table className="table table-bordered table-hover">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Tên công việc</th>
                                            <th>Dự án</th>
                                            <th>Mô tả</th>
                                            <th>Người phụ trách</th>
                                            <th>Ngày bắt đầu</th>
                                            <th>Deadline</th>
                                            <th>Tiến độ thời hạn</th>
                                            <th>Trạng thái</th>
                                            <th>Hành động</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {tasks.map((task, index) => (
                                            <tr key={task.taskId}>
                                                <td>{index + 1}</td>
                                                <td>{task.taskName}</td>
                                                <td>{projects.find(p => p.projectId === task.projectId)?.projectName || "Không rõ"}</td>
                                                <td>{task.description}</td>
                                                <td>{users.find(u => u.userId === task.assignedTo)?.fullName || "Không rõ"}</td>
                                                <td>{task.startDate}</td>
                                                <td>{task.dueDate?.split("T")[0]}</td>
                                                <td>{getDeadlineWarning(task)}</td>
                                                <td>
                                                    <span className={`badge ${getStatusBadge(task.status).className}`}>
                                                        {getStatusBadge(task.status).text}
                                                    </span>
                                                </td>

                                                <td>
                                                    <button className="btn btn-sm btn-warning" onClick={() => handleEdit(task)}>
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(task.taskId)}>
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>

                                </table>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Modal Thêm/Sửa */}
            <div className="modal fade" id="addTaskModal" tabIndex="-1" role="dialog" aria-labelledby="addTaskModalLabel" aria-hidden="true">
                <div className="modal-dialog" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="addTaskModalLabel">{editingId ? "Sửa" : "Thêm"} công việc</h5>
                            <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Tên công việc</label>
                                    <input type="text" name="taskName" className="form-control" value={formTask.taskName} onChange={handleInput} required />
                                </div>
                                <div className="form-group">
                                    <label>Dự án</label>
                                    <select
                                        name="projectId"
                                        className="form-control"
                                        value={formTask.projectId}
                                        onChange={handleInput}
                                        required
                                    >
                                        <option value="">-- Chọn dự án --</option>
                                        {projects
                                            .filter(project => project.status === "pending" || project.status === "in_progress")
                                            .map(project => (
                                                <option key={project.projectId} value={project.projectId}>
                                                    {project.projectName}
                                                </option>
                                            ))}

                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Mô tả</label>
                                    <textarea name="description" className="form-control" rows="3" value={formTask.description} onChange={handleInput}></textarea>
                                </div>
                                <div className="form-group">
                                    <label>Người phụ trách (chỉ trưởng phòng đang hoạt động)</label>
                                    <select
                                        name="assignedTo"
                                        className="form-control"
                                        value={formTask.assignedTo}
                                        onChange={handleInput}
                                        required
                                    >
                                        <option value="">-- Chọn người phụ trách --</option>
                                        {users
                                            .filter(user => Number(user.roleId) === 3 && user.isActive && !user.isDeleted)
                                            .map(user => (
                                                <option key={user.userId} value={user.userId}>
                                                    {user.fullName}
                                                </option>
                                            ))}
                                        {formTask.assignedTo && !users.some(user =>
                                            user.userId === Number(formTask.assignedTo) &&
                                            Number(user.roleId) === 3 &&
                                            user.isActive &&
                                            !user.isDeleted
                                        ) && (() => {
                                            const oldUser = users.find(user => user.userId === Number(formTask.assignedTo));
                                            return oldUser ? (
                                                <option key={oldUser.userId} value={oldUser.userId}>
                                                    ⚠️ {oldUser.fullName} (đã bị khóa)
                                                </option>
                                            ) : null;
                                        })()}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Ngày bắt đầu</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        name="startDate"
                                        value={formTask.startDate}
                                        onChange={handleInput}
                                        min={new Date().toISOString().split("T")[0]}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Deadline</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        name="dueDate"
                                        value={formTask.endDate}
                                        onChange={handleInput}
                                        min={new Date().toISOString().split("T")[0]}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Trạng thái</label>
                                    <select name="status" className="form-control" value={formTask.status} onChange={handleInput}>
                                        <option value="pending">Chưa bắt đầu</option>
                                        <option value="in_progress">Đang tiến hành</option>
                                        <option value="completed">Hoàn thành</option>
                                        <option value="on_hold">Tạm dừng</option>
                                    </select>
                                </div>
                                <button type="submit" className="btn btn-primary">Lưu</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminTasks;
