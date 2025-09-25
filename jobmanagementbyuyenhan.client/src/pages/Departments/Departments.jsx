import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Cấu hình axios baseURL để tránh lỗi port
const api = axios.create({
    baseURL: "https://localhost:7150/api", // 🟢 CHỈNH LẠI nếu backend bạn chạy cổng khác
    withCredentials: true
});

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [newDepartment, setNewDepartment] = useState({ departmentName: "", description: "" });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            const res = await api.get("/departments");
            setDepartments(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi tải danh sách phòng ban");
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewDepartment(prev => ({ ...prev, [name]: value }));
    };

    const isDuplicateName = (name) =>
        departments.some(d =>
            d.departmentName.trim().toLowerCase() === name.trim().toLowerCase() &&
            d.departmentId !== editingId
        );

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!newDepartment.departmentName.trim()) {
            toast.warning("⚠️ Tên phòng ban không được để trống");
            return;
        }

        if (isDuplicateName(newDepartment.departmentName)) {
            toast.warning("⚠️ Tên phòng ban đã tồn tại");
            return;
        }

        try {
            if (editingId) {
                await api.put(`/departments/${editingId}`, { ...newDepartment, departmentId: editingId });
                toast.success("✅ Cập nhật phòng ban thành công");
            } else {
                await api.post("/departments", newDepartment);
                toast.success("✅ Thêm phòng ban thành công");
            }

            setNewDepartment({ departmentName: "", description: "" });
            setEditingId(null);
            fetchDepartments();
            window.$("#addDepartmentModal").modal("hide");
        } catch (err) {
            console.error(err);
            toast.error(`❌ ${err.response?.data || "Lỗi khi lưu phòng ban"}`);
        }
    };

    const handleEdit = (dept) => {
        setEditingId(dept.departmentId);
        setNewDepartment({ departmentName: dept.departmentName, description: dept.description });
        window.$("#addDepartmentModal").modal("show");
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xóa phòng ban này?")) return;
        try {
            await api.delete(`/departments/${id}`);
            toast.success("🗑️ Xóa phòng ban thành công");
            fetchDepartments();
        } catch (err) {
            console.error(err);
            toast.error("❌ Lỗi khi xóa phòng ban");
        }
    };

    return (
        <>
            <ToastContainer />
            <div className="content-wrapper">
                <section className="content-header">
                    <h1>Quản lý phòng ban</h1>
                </section>

                <section className="content">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Danh sách phòng ban</h3>
                            <button
                                className="btn btn-primary float-right"
                                data-toggle="modal"
                                data-target="#addDepartmentModal"
                                onClick={() => {
                                    setNewDepartment({ departmentName: "", description: "" });
                                    setEditingId(null);
                                }}
                            >
                                <i className="fas fa-plus"></i> Thêm phòng ban
                            </button>
                        </div>
                        <div className="card-body">
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Tên phòng ban</th>
                                        <th>Mô tả</th>
                                        <th>Hành động</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {departments.length > 0 ? (
                                        departments.map((d, i) => (
                                            <tr key={d.departmentId}>
                                                <td>{i + 1}</td>
                                                <td>{d.departmentName}</td>
                                                <td>{d.description}</td>
                                                <td>
                                                    <button className="btn btn-warning btn-sm mr-1" onClick={() => handleEdit(d)}>
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.departmentId)}>
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center text-muted">
                                                Không có dữ liệu
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            </div>

            {/* Modal Thêm/Sửa */}
            <div className="modal fade" id="addDepartmentModal" tabIndex="-1" role="dialog">
                <div className="modal-dialog" role="document">
                    <form className="modal-content" onSubmit={handleSubmit}>
                        <div className="modal-header position-relative">
                            <h5 className="modal-title">{editingId ? "Sửa" : "Thêm"} phòng ban</h5>
                            <button
                                type="button"
                                className="close"
                                data-dismiss="modal"
                                style={{
                                    position: "absolute",
                                    top: "19px",
                                    left: "199px",
                                    background: "none",
                                    border: "none",
                                    fontSize: "24px",
                                    color: "#000",         // ← màu đen
                                    fontWeight: "bold",
                                    cursor: "pointer"
                                }}
                            >
                                <span>&times;</span>
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="form-group">
                                <label>Tên phòng ban</label>
                                <input
                                    name="departmentName"
                                    value={newDepartment.departmentName}
                                    onChange={handleInputChange}
                                    className="form-control"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Mô tả</label>
                                <textarea
                                    name="description"
                                    value={newDepartment.description}
                                    onChange={handleInputChange}
                                    className="form-control"
                                ></textarea>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-primary" type="submit">
                                {editingId ? "Cập nhật" : "Lưu"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

        </>
    );
};

export default Departments;
