import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const StaffList = () => {
    const [staff, setStaff] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);

    // ➕ State cho lọc và tìm kiếm
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");

    const API_BASE = "https://localhost:7150";

    useEffect(() => {
        fetchStaff();
    }, []);

    const fetchStaff = async () => {
        try {
            const res = await axios.get(`${API_BASE}/api/staff`);
            setStaff(res.data);
        } catch (err) {
            console.error("❌ Lỗi khi tải danh sách nhân viên:", err);
            toast.error(err.response?.data || "❌ Không thể tải danh sách nhân viên!");
        }
    };

    const handleView = (user) => {
        setSelectedUser(user);
        window.$("#viewModal").modal("show");
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xoá?")) return;
        try {
            await axios.delete(`${API_BASE}/api/staff/${id}`);
            toast.success("✅ Xoá thành công");
            fetchStaff();
        } catch (err) {
            const errorMessage = err.response?.data || "❌ Xoá thất bại";
            toast.error(errorMessage);
        }
    };

    // ➕ Lọc và tìm kiếm
    const filteredStaff = staff.filter((user) => {
        const matchStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && user.isActive) ||
            (statusFilter === "inactive" && !user.isActive);

        const matchSearch =
            user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.department?.departmentName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.role?.roleName || "").toLowerCase().includes(searchTerm.toLowerCase());

        return matchStatus && matchSearch;
    });

    return (
        <>
            <ToastContainer />
            <div className="content-wrapper">
                <section className="content-header">
                    <div className="container-fluid">
                        <h1>Danh sách nhân viên</h1>
                    </div>
                </section>

                <section className="content">
                    <div className="container-fluid">
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Danh sách toàn bộ nhân viên</h3>
                            </div>

                            {/* ➕ Thanh lọc trạng thái & tìm kiếm */}
                            <div className="card-body pb-0">
                                <div className="row mb-3">
                                    <div className="col-md-3">
                                        <select
                                            className="form-control"
                                            value={statusFilter}
                                            onChange={(e) => setStatusFilter(e.target.value)}
                                        >
                                            <option value="all">-- Tất cả trạng thái --</option>
                                            <option value="active">Đang hoạt động</option>
                                            <option value="inactive">Đã khoá</option>
                                        </select>
                                    </div>
                                    <div className="col-md-4">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Tìm kiếm họ tên, email, phòng ban, vai trò..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="card-body">
                                <table className="table table-bordered table-hover">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Họ tên</th>
                                            <th>Email</th>
                                            <th>Phòng ban</th>
                                            <th>Vai trò</th>
                                            <th>Trạng thái</th>
                                            <th>Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredStaff.map((user, index) => (
                                            <tr key={user.userId}>
                                                <td>{index + 1}</td>
                                                <td>{user.fullName}</td>
                                                <td>{user.email}</td>
                                                <td>{user.department?.departmentName}</td>
                                                <td>{user.role?.roleName}</td>
                                                <td>
                                                    <span className={`badge ${user.isActive ? "badge-success" : "badge-secondary"}`}>
                                                        {user.isActive ? "Đang hoạt động" : "Đã khoá"}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button
                                                        className="btn btn-sm btn-info"
                                                        onClick={() => handleView(user)}
                                                        title="Xem chi tiết"
                                                    >
                                                        <i className="fas fa-eye"></i>
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-danger ml-2"
                                                        onClick={() => handleDelete(user.userId)}
                                                        title="Xoá"
                                                    >
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredStaff.length === 0 && (
                                            <tr>
                                                <td colSpan="7" className="text-center text-muted">
                                                    Không tìm thấy nhân viên nào!
                                                </td>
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
                            <h5 className="modal-title">Chi tiết nhân viên</h5>
                            <button type="button" className="close" data-dismiss="modal">
                                <span>&times;</span>
                            </button>
                        </div>
                        <div className="modal-body">
                            {selectedUser && (
                                <ul className="list-group">
                                    <li className="list-group-item"><strong>Họ tên:</strong> {selectedUser.fullName}</li>
                                    <li className="list-group-item"><strong>Email:</strong> {selectedUser.email}</li>
                                    <li className="list-group-item"><strong>Phòng ban:</strong> {selectedUser.department?.departmentName}</li>
                                    <li className="list-group-item"><strong>Vai trò:</strong> {selectedUser.role?.roleName}</li>
                                    <li className="list-group-item"><strong>Trạng thái:</strong> {selectedUser.isActive ? "Đang hoạt động" : "Đã khoá"}</li>
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default StaffList;
