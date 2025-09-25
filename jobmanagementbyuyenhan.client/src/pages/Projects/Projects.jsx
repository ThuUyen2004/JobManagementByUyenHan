import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [formProject, setFormProject] = useState({
        projectName: "",
        description: "",
        startDate: "",
        endDate: "",
        status: "pending"
    });
    const [editingId, setEditingId] = useState(null);

    const API_BASE = "https://localhost:7150";

    useEffect(() => {
        fetchProjects(); // Gọi ngay khi mở trang

        const intervalId = setInterval(() => {
            fetchProjects(); // Gọi lại mỗi 3 giây
        }, 3000);

        return () => clearInterval(intervalId); // Dọn dẹp khi rời trang
    }, []);


    const fetchProjects = async () => {
        try {
            const res = await axios.get(`${API_BASE}/api/projects`);
            setProjects(res.data);
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi khi tải dự án");
        }
    };

    const handleInput = (e) => {
        const { name, value } = e.target;
        setFormProject({ ...formProject, [name]: value });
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
            default:
                return { text: "Không rõ", className: "badge-light" };
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (!formProject.projectName.trim()) {
                toast.warning("⚠️ Tên dự án không được để trống");
                return;
            }
            if (editingId) {
                await axios.put(`${API_BASE}/api/projects/${editingId}`, { ...formProject, projectId: editingId });
                toast.success("✅ Cập nhật dự án thành công");
            } else {
                await axios.post(`${API_BASE}/api/projects`, formProject);
                toast.success("✅ Thêm dự án thành công");
            }
            setFormProject({ projectName: "", description: "", startDate: "", endDate: "", status: "pending" });
            setEditingId(null);
            fetchProjects();
            window.$("#addProjectModal").modal("hide");
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi khi thêm dự án");
        }
    };

    const handleEdit = (project) => {
        setEditingId(project.projectId);
        setFormProject({
            projectName: project.projectName || "",
            description: project.description || "",
            startDate: project.startDate || "",
            endDate: project.endDate || "",
            status: project.status || "pending"
        });
        window.$("#addProjectModal").modal("show");
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xóa dự án này?")) return;
        try {
            await axios.delete(`${API_BASE}/api/projects/${id}`);
            toast.success("🗑️ Xóa dự án thành công");
            fetchProjects();
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi khi xóa dự án");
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
                                <h1>Quản lý dự án</h1>
                            </div>
                            <div className="col-sm-6">
                                <ol className="breadcrumb float-sm-right">
                                    <li className="breadcrumb-item"><a href="#">Trang chủ</a></li>
                                    <li className="breadcrumb-item active">Dự án</li>
                                </ol>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="content">
                    <div className="container-fluid">
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Danh sách dự án</h3>
                                <button className="btn btn-primary float-right" data-toggle="modal" data-target="#addProjectModal" onClick={() => {
                                    setFormProject({ projectName: "", description: "", startDate: "", endDate: "", status: "pending" });
                                    setEditingId(null);
                                }}>
                                    <i className="fas fa-plus"></i> Thêm dự án
                                </button>
                            </div>
                            <div className="card-body">
                                <table className="table table-bordered table-hover">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Tên dự án</th>
                                            <th>Mô tả</th>
                                            <th>Ngày bắt đầu</th>
                                            <th>Deadline</th>
                                            <th>Trạng thái</th>
                                            <th>Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {projects.map((project, index) => (
                                            <tr key={project.projectId}>
                                                <td>{index + 1}</td>
                                                <td>{project.projectName}</td>
                                                <td>{project.description}</td>
                                                <td>{project.startDate}</td>
                                                <td>{project.endDate}</td>
                                                <td>
                                                    <span className={`badge ${getStatusBadge(project.status).className}`}>
                                                        {getStatusBadge(project.status).text}
                                                    </span>
                                                </td>

                                                <td>
                                                    <button className="btn btn-sm btn-warning" onClick={() => handleEdit(project)}><i className="fas fa-edit"></i></button>
                                                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(project.projectId)}><i className="fas fa-trash"></i></button>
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

            <div className="modal fade" id="addProjectModal" tabIndex="-1" role="dialog" aria-labelledby="addProjectModalLabel" aria-hidden="true">
                <div className="modal-dialog" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="addProjectModalLabel">{editingId ? "Sửa" : "Thêm"} dự án</h5>
                            <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Tên dự án</label>
                                    <input type="text" className="form-control" name="projectName" value={formProject.projectName} onChange={handleInput} required />
                                </div>
                                <div className="form-group">
                                    <label>Mô tả</label>
                                    <textarea className="form-control" name="description" rows="3" value={formProject.description} onChange={handleInput}></textarea>
                                </div>
                                <div className="form-group">
                                    <label>Ngày bắt đầu</label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        name="startDate"
                                        value={formProject.startDate}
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
                                        name="endDate"
                                        value={formProject.endDate}
                                        onChange={handleInput}
                                        min={new Date().toISOString().split("T")[0]}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Trạng thái</label>
                                    <select className="form-control" name="status" value={formProject.status} onChange={handleInput}>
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

export default Projects;
