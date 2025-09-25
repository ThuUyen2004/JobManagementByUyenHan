import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Roles = () => {
    const [roles, setRoles] = useState([]);
    const [roleName, setRoleName] = useState('');
    const [selectedRole, setSelectedRole] = useState(null);

    const apiUrl = "https://localhost:7150/api/roles";

    // Load danh sách vai trò
    const fetchRoles = async () => {
        try {
            const response = await axios.get(apiUrl);
            setRoles(response.data);
        } catch (error) {
            console.error("Lỗi khi lấy vai trò:", error);
        }
    };

    useEffect(() => {
        fetchRoles();
    }, []);

    // Thêm vai trò
    const handleAddRole = async (e) => {
        e.preventDefault();
        try {
            await axios.post(apiUrl, { roleName });
            setRoleName('');
            fetchRoles();
            window.$('#addRoleModal').modal('hide'); // đóng modal
        } catch (error) {
            console.error("Lỗi khi thêm vai trò:", error);
        }
    };

    // Mở modal sửa
    const openEditModal = (role) => {
        setSelectedRole(role);
        setRoleName(role.roleName);
        window.$('#addRoleModal').modal('show');
    };

    // Sửa vai trò
    const handleEditRole = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`${apiUrl}/${selectedRole.roleId}`, { ...selectedRole, roleName });
            setSelectedRole(null);
            setRoleName('');
            fetchRoles();
            window.$('#addRoleModal').modal('hide');
        } catch (error) {
            console.error("Lỗi khi sửa vai trò:", error);
        }
    };

    // Xóa vai trò
    const handleDeleteRole = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa vai trò này không?")) {
            try {
                await axios.delete(`${apiUrl}/${id}`);
                fetchRoles();
            } catch (error) {
                console.error("Lỗi khi xóa vai trò:", error);
            }
        }
    };

    return (
        <>
            <div className="content-wrapper">
                <section className="content-header">
                    <div className="container-fluid">
                        <div className="row mb-2">
                            <div className="col-sm-6">
                                <h1>Quản lý vai trò</h1>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="content">
                    <div className="container-fluid">
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Danh sách vai trò</h3>
                                <button
                                    className="btn btn-primary float-right"
                                    data-toggle="modal"
                                    data-target="#addRoleModal"
                                    onClick={() => {
                                        setSelectedRole(null);
                                        setRoleName('');
                                    }}
                                >
                                    <i className="fas fa-plus"></i> Thêm vai trò
                                </button>
                            </div>
                            <div className="card-body">
                                <table className="table table-bordered table-hover">
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Tên vai trò</th>
                                            <th>Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {roles.map((role, index) => (
                                            <tr key={role.roleId}>
                                                <td>{index + 1}</td>
                                                <td>{role.roleName}</td>
                                                <td>
                                                    <button
                                                        className="btn btn-sm btn-warning mr-2"
                                                        onClick={() => openEditModal(role)}
                                                    >
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => handleDeleteRole(role.roleId)}
                                                    >
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {roles.length === 0 && (
                                            <tr>
                                                <td colSpan="3" className="text-center">
                                                    Không có dữ liệu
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

            {/* Modal thêm/sửa */}
            <div className="modal fade" id="addRoleModal" tabIndex="-1" role="dialog" aria-labelledby="addRoleModalLabel" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <form onSubmit={selectedRole ? handleEditRole : handleAddRole} className="modal-content p-3 rounded">
                        <div className="modal-header border-0">
                            <h5 className="modal-title" id="addRoleModalLabel">
                                {selectedRole ? 'Sửa vai trò' : 'Thêm vai trò'}
                            </h5>
                            <button
                                type="button"
                                className="close"
                                data-dismiss="modal"
                                aria-label="Close"
                                style={{
                                    background: "none",
                                    border: "none",
                                    fontSize: "24px",
                                    color: "#000",
                                    fontWeight: "bold",
                                    cursor: "pointer",
                                    width: "50px",
                                }}
                            >
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="form-group">
                                <label>Tên vai trò</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={roleName}
                                    onChange={(e) => setRoleName(e.target.value)}
                                    placeholder="VD: Quản trị viên"
                                    required
                                />
                            </div>
                        </div>

                        <div className="modal-footer border-0 pt-0">
                            <button type="submit" className="btn btn-primary btn-block" style={{ width: "100%" }}>
                                Lưu
                            </button>
                        </div>
                    </form>
                </div>
            </div>

        </>
    );
};

export default Roles;
