import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ManagerSuntasks = () => {
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [parentTasks, setParentTasks] = useState([]);
    const currentUser = JSON.parse(localStorage.getItem("user"));

    const [formTask, setFormTask] = useState({
        taskName: "",
        assignedTo: "",
        startDate: "",
        dueDate: "",
        status: "pending",
        parentTaskId: null
    });
    const [editingId, setEditingId] = useState(null);

    const API_BASE = "https://localhost:7150";

    useEffect(() => {
        const fetchParentTasks = async () => {
            const managerId = localStorage.getItem('userId');
            try {
                const response = await axios.get(`${API_BASE}/api/ManagerSubtasks/assigned-to-manager/${managerId}`);
                setParentTasks(response.data);
            } catch (err) {
                console.error("Lỗi khi load task cha:", err);
            }
        };

        fetchParentTasks();
    }, []);

    useEffect(() => {
        const loadData = async () => {
            await fetchTasks();
        };
        loadData();
    }, []);

    const fetchTasks = async () => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            const res = await axios.get(`${API_BASE}/api/Tasks/subtasks/manager/${user.userId}`);
            const loadedTasks = res.data;
            setTasks(loadedTasks);
            fetchUsers(loadedTasks);
        } catch (err) {
            console.error(err);
            toast.error("Lỗi khi tải danh sách công việc nhỏ");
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

    const getStatusBadge = (progress) => {
        if (progress === 100) {
            return <span className="badge badge-success">Hoàn thành</span>;
        } else if (progress >= 70) {
            return <span className="badge badge-primary">Sắp hoàn thành</span>;
        } else if (progress >= 40) {
            return <span className="badge badge-warning">Đang làm</span>;
        } else if (progress > 0) {
            return <span className="badge" style={{ backgroundColor: "#fd7e14", color: "#fff" }}>Mới bắt đầu</span>;
        } else {
            return <span className="badge badge-danger">Chưa bắt đầu</span>;
        }
    };

    const fetchUsers = async (tasks = []) => {
        try {

            const user = JSON.parse(localStorage.getItem("user"));
            const res = await axios.get(`${API_BASE}/api/ManagerSubtasks/GetEmployeesByManager/${user.userId}`);
            let activeUsers = res.data.filter(u => u.role !== "Manager"); // Lọc ra tất cả trưởng phòng

            const allUserIds = new Set(activeUsers.map(u => u.userId));

            tasks.forEach(task => {
                if (task.assignedBy && !allUserIds.has(task.assignedBy)) {
                    allUserIds.add(task.assignedBy);
                }
            });

            const uniqueIds = [...allUserIds];
            const promises = uniqueIds.map(id => axios.get(`${API_BASE}/api/Users/${id}`).then(r => r.data).catch(() => null));
            const fullUsers = (await Promise.all(promises)).filter(Boolean);

            // Lọc lại lần nữa để chắc chắn không có trưởng phòng
            const filteredUsers = fullUsers.filter(u => u.role !== "Manager");

            setUsers(filteredUsers);
        } catch (err) {
            console.error("Lỗi khi tải danh sách người dùng:", err.response?.data || err.message);
            toast.error("Lỗi khi tải danh sách nhân viên phòng bạn");
        }
    };
    const handleInput = (e) => {
        const { name, value } = e.target;
        setFormTask({ ...formTask, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const user = JSON.parse(localStorage.getItem("user"));

        try {
            const newTask = { ...formTask };
            if (!formTask.assignedTo || !formTask.parentTaskId) {
                toast.error("Vui lòng chọn người phụ trách và công việc cha");
                return;
            }

            if (editingId) {
                await axios.put(`${API_BASE}/api/Tasks/${editingId}`, {
                    ...newTask,
                    taskId: editingId,
                });
                toast.success("✅ Cập nhật công việc nhỏ thành công");
            } else {
                await axios.post(`${API_BASE}/api/ManagerSubtasks`, {
                    ...newTask,
                    assignedBy: user.userId
                });
                toast.success("✅ Thêm công việc nhỏ thành công");
            }

            fetchTasks();
            setFormTask({
                taskName: "",
                assignedTo: "",
                startDate: "",
                dueDate: "",
                status: "pending",
                parentTaskId: null,
            });
            setEditingId(null);
            window.$("#addTaskModal").modal("hide");
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi khi lưu công việc");
        }
    };

    const handleEdit = (task) => {
        setEditingId(task.taskId);
        setFormTask({
            taskName: task.taskName || "",
            assignedTo: task.assignedTo || "",
            startDate: task.startDate?.split("T")[0] || "",
            dueDate: task.dueDate?.split("T")[0] || "",
            status: task.status || "pending",
            parentTaskId: task.parentTaskId || null
        });
        window.$("#addTaskModal").modal("show");
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xóa công việc nhỏ này?")) return;
        try {
            await axios.delete(`${API_BASE}/api/Tasks/${id}`);
            toast.success("🗑️ Xóa công việc nhỏ thành công");
            fetchTasks();
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi khi xóa công việc nhỏ");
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
                                <h1>Phân công công việc nhỏ</h1>
                            </div>
                            <div className="col-sm-6">
                                <ol className="breadcrumb float-sm-right">
                                    <li className="breadcrumb-item"><a href="#">Trang chủ</a></li>
                                    <li className="breadcrumb-item active">Subtasks</li>
                                </ol>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="content">
                    <div className="container-fluid">
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Danh sách công việc nhỏ</h3>
                                <button className="btn btn-primary float-right" data-toggle="modal" data-target="#addTaskModal" onClick={() => {
                                    setFormTask({ taskName: "", assignedTo: "", startDate: "", dueDate: "", status: "pending", parentTaskId: null });
                                    setEditingId(null);
                                }}>
                                    <i className="fas fa-plus"></i> Thêm subtask
                                </button>
                            </div>
                            <div className="card-body">
                                <table className="table table-bordered table-hover">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Tên subtask</th>
                                            <th>Người giao</th>
                                            <th>Nhân viên phụ trách</th>
                                            <th>Ngày bắt đầu</th>
                                            <th>Deadline</th>
                                            <th>Trạng thái</th>
                                            <th>Tiến độ thời hạn</th>

                                            <th>Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tasks.map((task, index) => (
                                            <tr key={task.taskId}>
                                                <td>{index + 1}</td>
                                                <td>{task.taskName}</td>
                                                <td>{users.find(u => u.userId === task.assignedBy)?.fullName || "Không rõ"}</td>
                                                <td>{users.find(u => u.userId === task.assignedTo)?.fullName || "Không rõ"}</td>
                                                <td>{task.startDate?.split("T")[0]}</td>
                                                <td>{task.dueDate?.split("T")[0]}</td>
                                                <td>{getStatusBadge(task.progress)}</td>

                                                <td>{getDeadlineWarning(task)}</td>

                                                <td>
                                                    <button className="btn btn-sm btn-warning" onClick={() => handleEdit(task)}><i className="fas fa-edit"></i></button>
                                                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(task.taskId)}><i className="fas fa-trash"></i></button>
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


            {/* Modal thêm/sửa công việc */}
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
                                    <label>Tên subtask</label>
                                    <input type="text" name="taskName" className="form-control" value={formTask.taskName} onChange={handleInput} required />
                                </div>
                                <div className="form-group">
                                    <label>Người giao</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={JSON.parse(localStorage.getItem("user"))?.fullName || "Không rõ"}
                                        readOnly
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Chọn công việc do Admin giao</label>
                                    <select
                                        className="form-control"
                                        name="parentTaskId"
                                        value={formTask.parentTaskId || ""}
                                        onChange={(e) => setFormTask({ ...formTask, parentTaskId: parseInt(e.target.value) })}
                                        required
                                    >
                                        <option value="">-- Chọn công việc mà Admin giao cho bạn --</option>
                                        {parentTasks.map((task) => (
                                            <option key={task.taskId} value={task.taskId}>
                                                {task.taskName}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                             

                                <div className="form-group">
                                    <label>Nhân viên phụ trách</label>
                                    <select
                                        name="assignedTo"
                                        className="form-control"
                                        value={formTask.assignedTo}
                                        onChange={handleInput}
                                        required
                                    >
                                        <option value="">-- Chọn nhân viên phụ trách --</option>

                                        {!users.find(u => u.userId === parseInt(formTask.assignedTo)) && formTask.assignedTo && (
                                            <option value={formTask.assignedTo} disabled>
                                                ⚠️ [Tài khoản đã bị khóa]
                                            </option>
                                        )}

                                        {users
                                            .filter(user => user.userId !== currentUser?.userId)
                                            .map(user => (
                                                <option key={user.userId} value={user.userId}>
                                                    {user.fullName}
                                                </option>
                                            ))}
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
                                        value={formTask.dueDate}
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

export default ManagerSuntasks;
