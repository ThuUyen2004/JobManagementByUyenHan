import React, { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Users = () => {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [departments, setDepartments] = useState([]);

    // ➕ State cho lọc & tìm kiếm
    const [statusFilter, setStatusFilter] = useState("all"); // all, active, inactive
    const [searchTerm, setSearchTerm] = useState("");

    const [formUser, setFormUser] = useState({
        userId: 0,
        employeeCode: "",
        fullName: "",
        email: "",
        passwordHash: "",
        roleId: "",
        departmentId: "",
        isActive: true,
        isDeleted: false
    });

    const isEdit = formUser.userId !== 0;

    useEffect(() => {
        fetchUsers();
        fetchRoles();
        fetchDepartments();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axios.get("https://localhost:7150/api/users");
            setUsers(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchRoles = async () => {
        const res = await axios.get("https://localhost:7150/api/roles");
        setRoles(res.data);
    };

    const fetchDepartments = async () => {
        const res = await axios.get("https://localhost:7150/api/departments");
        setDepartments(res.data);
    };

    const handleInput = (e) => {
        const { name, value, type, checked } = e.target;
        const val = type === "checkbox" ? checked : value;
        setFormUser({ ...formUser, [name]: val });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            ...formUser,
            roleId: parseInt(formUser.roleId),
            departmentId: parseInt(formUser.departmentId),
            isDeleted: formUser.isDeleted || false
        };

        if (!payload.employeeCode || payload.employeeCode.trim() === "") {
            toast.error("❌ Mã nhân viên không được để trống!");
            return;
        }

        if (!payload.email || payload.email.trim() === "") {
            toast.error("❌ Email không được để trống!");
            return;
        }

        // Kiểm tra mã nhân viên không trùng
        const duplicateCode = users.some(u => u.employeeCode === payload.employeeCode && u.userId !== payload.userId);
        if (duplicateCode) {
            toast.error("❌ Mã nhân viên đã tồn tại!");
            return;
        }

        if (payload.roleId === 3) {
            const hasLeader = users.some(
                u =>
                    u.roleId === 3 &&
                    u.departmentId === payload.departmentId &&
                    !u.isDeleted &&
                    u.userId !== payload.userId &&
                    (u.isActive === true || u.isActive === null)
            );
            if (hasLeader) {
                toast.error("❌ Phòng ban này đã có trưởng phòng đang hoạt động hoặc chưa rõ trạng thái!");
                return;
            }
        }

        try {
            if (isEdit) {
                await axios.put(`https://localhost:7150/api/users/${formUser.userId}`, payload);
                toast.success("✅ Cập nhật thành công");
            } else {
                await axios.post("https://localhost:7150/api/users", payload);
                toast.success("✅ Thêm mới thành công");
            }
            fetchUsers();
            resetForm();
            window.$("#addUserModal").modal("hide");
        } catch (err) {
            toast.error("❌ Lỗi khi lưu thông tin người dùng!");
            console.error("Chi tiết:", err);
        }
    };

    const resetForm = () => {
        setFormUser({ userId: 0, employeeCode: "", fullName: "", email: "", passwordHash: "", roleId: "", departmentId: "", isActive: true, isDeleted: false });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xoá?")) return;
        try {
            await axios.delete(`https://localhost:7150/api/users/${id}`);
            toast.success("✅ Xoá thành công");
            fetchUsers();
        } catch (err) {
            toast.error("❌ Xoá thất bại");
            console.error("Chi tiết:", err);
        }
    };

    const handleEdit = (user) => {
        setFormUser({
            ...user,
            roleId: user.roleId?.toString() || "",
            departmentId: user.departmentId?.toString() || "",
            passwordHash: ""
        });
        window.$("#addUserModal").modal("show");
    };

    // ➕ Lọc & tìm kiếm (client-side)
    const filteredUsers = users.filter(u => {
        const matchStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && u.isActive) ||
            (statusFilter === "inactive" && !u.isActive);

        const matchSearch =
            u.employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email.toLowerCase().includes(searchTerm.toLowerCase());

        return matchStatus && matchSearch;
    });

    return (
        <>
            <div className="content-wrapper">
                <section className="content-header">
                    <div className="container-fluid">
                        <div className="row mb-2">
                            <div className="col-sm-6">
                                <h1>Quản lý người dùng</h1>
                            </div>
                            <div className="col-sm-6">
                                <ol className="breadcrumb float-sm-right">
                                    <li className="breadcrumb-item"><a href="#">Trang chủ</a></li>
                                    <li className="breadcrumb-item active">Người dùng</li>
                                </ol>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="content">
                 <div className="container-fluid">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Danh sách nhân viên</h3>
                            <button className="btn btn-primary float-right" data-toggle="modal" data-target="#addUserModal" onClick={resetForm}>
                                <i className="fas fa-user-plus"></i> Thêm người dùng
                            </button>
                        </div>
                            {/* ➕ Thanh lọc trạng thái + ô tìm kiếm */}
                            <div className="card-body pb-0">
                                <div className="row mb-3">
                                    <div className="col-md-3">
                                        <select className="form-control" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                                            <option value="all">-- Tất cả trạng thái --</option>
                                            <option value="active">Hoạt động</option>
                                            <option value="inactive">Đã khoá</option>
                                        </select>
                                    </div>
                                    <div className="col-md-4">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Tìm kiếm theo mã NV, họ tên hoặc email..."
                                            value={searchTerm}
                                            onChange={e => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="card-body">
                                <table className="table table-bordered table-hover">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Mã NV</th>
                                            <th>Họ tên</th>
                                            <th>Email</th>
                                            <th>Vai trò</th>
                                            <th>Phòng ban</th>
                                            <th>Trạng thái</th>
                                            <th>Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredUsers.map((user, index) => (
                                            <tr key={user.userId}>
                                                <td>{index + 1}</td>
                                                <td>{user.employeeCode}</td>
                                                <td>{user.fullName}</td>
                                                <td>{user.email}</td>
                                                <td>{user.role?.roleName}</td>
                                                <td>{user.department?.departmentName}</td>
                                                <td>
                                                    <span className={`badge ${user.isActive ? "badge-success" : "badge-secondary"}`}>
                                                        {user.isActive ? "Hoạt động" : "Đã khoá"}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button className="btn btn-sm btn-warning" onClick={() => handleEdit(user)}><i className="fas fa-edit"></i></button>
                                                    <button className="btn btn-sm btn-danger ml-2" onClick={() => handleDelete(user.userId)}><i className="fas fa-trash"></i></button>
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredUsers.length === 0 && (
                                            <tr>
                                                <td colSpan="8" className="text-center text-muted">Không tìm thấy người dùng nào!</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <div className="modal fade" id="addUserModal" tabIndex="-1" role="dialog" aria-labelledby="addUserModalLabel" aria-hidden="true">
                <div className="modal-dialog" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="addUserModalLabel">{isEdit ? "Cập nhật người dùng" : "Thêm người dùng"}</h5>
                            <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Mã nhân viên</label>
                                    <input type="text" className="form-control" name="employeeCode" value={formUser.employeeCode} onChange={handleInput} placeholder="VD: EMP001" required />
                                </div>
                                <div className="form-group">
                                    <label>Họ tên</label>
                                    <input type="text" className="form-control" name="fullName" value={formUser.fullName} onChange={handleInput} placeholder="Nhập họ tên" required />
                                </div>
                                <div className="form-group">
                                    <label>Email</label>
                                    <input type="email" className="form-control" name="email" value={formUser.email} onChange={handleInput} placeholder="email@company.com" required />
                                </div>
                                <div className="form-group">
                                    <label>Vai trò</label>
                                    <select className="form-control" name="roleId" value={formUser.roleId} onChange={handleInput} required>
                                        <option value="">-- Chọn vai trò --</option>
                                        {roles.map(r => <option key={r.roleId} value={r.roleId}>{r.roleName}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Phòng ban</label>
                                    <select className="form-control" name="departmentId" value={formUser.departmentId} onChange={handleInput} required>
                                        <option value="">-- Chọn phòng ban --</option>
                                        {departments.map(d => <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Mật khẩu</label>
                                    <input type="password" className="form-control" name="passwordHash" value={formUser.passwordHash} onChange={handleInput} placeholder="******" required={!isEdit} />
                                </div>
                                <div className="form-group">
                                    <label>Trạng thái</label>
                                    <div className="form-check">
                                        <input className="form-check-input" type="checkbox" name="isActive" checked={formUser.isActive} onChange={handleInput} />
                                        <label className="form-check-label">Hoạt động</label>
                                    </div>
                                </div>
                                <button type="submit" className="btn btn-primary">{isEdit ? "Lưu" : "Thêm"}</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
        </>
    );
};

export default Users;
