import React, { useEffect, useState } from "react";
import axios from "axios";
import { Modal, Button, Form } from "react-bootstrap";
import { ToastContainer, toast } from "react-toastify";
import "bootstrap/dist/css/bootstrap.min.css";
import "react-toastify/dist/ReactToastify.css";

const DepartmentMembers = () => {
    const [members, setMembers] = useState([]);
    const [selectedMember, setSelectedMember] = useState(null);
    const [showViewModal, setShowViewModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState({});

    useEffect(() => {
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        try {
            const managerId = localStorage.getItem("userId");
            const response = await axios.get(`https://localhost:7150/api/DepartmentMembers?managerId=${managerId}`);
            setMembers(response.data);
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu:", error);
            toast.error("❌ Lỗi khi tải danh sách nhân viên");
        }
    };

    const handleView = (member) => {
        setSelectedMember(member);
        setShowViewModal(true);
    };

    const handleEdit = (member) => {
        setSelectedMember(member);
        setEditForm(member);
        setShowEditModal(true);
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveEdit = async () => {
        try {
            await axios.put(`https://localhost:7150/api/DepartmentMembers/${editForm.userId}`, editForm);
            setShowEditModal(false);
            fetchMembers();
            toast.success("✅ Cập nhật nhân viên thành công!");
        } catch (error) {
            console.error("Lỗi khi cập nhật:", error);
            toast.error("❌ Cập nhật thất bại");
        }
    };

    return (
        <div className="content-wrapper">
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />

            <section className="content-header">
                <div className="container-fluid">
                    <div className="row mb-2">
                        <div className="col-sm-6">
                            <h1>Danh sách nhân viên</h1>
                        </div>
                        <div className="col-sm-6">
                            <ol className="breadcrumb float-sm-right">
                                <li className="breadcrumb-item"><a href="#">Trang chủ</a></li>
                                <li className="breadcrumb-item active">Nhân viên</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </section>

            <section className="content">
                <div className="container-fluid">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Thành viên phòng ban </h3>
                        </div>
                        <div className="card-body">
                            <table className="table table-bordered table-hover">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Họ tên</th>
                                        <th>Email</th>
                                        <th>Trạng thái</th>
                                        <th>Hành động</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {members.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="text-center">Không có dữ liệu</td>
                                        </tr>
                                    ) : (
                                        members.map((member, index) => (
                                            <tr key={member.userId}>
                                                <td>{index + 1}</td>
                                                <td>{member.fullName}</td>
                                                <td>{member.email}</td>
                                                <td>
                                                    <span className={`badge ${member.isActive ? "badge-success" : "badge-danger"}`}>
                                                        {member.isActive ? "Đang hoạt động" : "Đã khóa"}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button className="btn btn-sm btn-primary mr-2" onClick={() => handleView(member)}>
                                                        <i className="fas fa-eye"></i> Xem
                                                    </button>
                                                    <button className="btn btn-sm btn-warning" onClick={() => handleEdit(member)}>
                                                        <i className="fas fa-edit"></i> Sửa
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {/* Modal Xem */}
            <Modal show={showViewModal} onHide={() => setShowViewModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Thông tin chi tiết</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedMember && (
                        <>
                            <p><strong>Họ tên:</strong> {selectedMember.fullName}</p>
                            <p><strong>Email:</strong> {selectedMember.email}</p>
                            <p><strong>Phòng ban:</strong> {selectedMember.departmentName}</p>
                            <p><strong>Vai trò:</strong> {selectedMember.roleName}</p>
                            <p><strong>Trạng thái:</strong> {selectedMember.isActive ? "Đang hoạt động" : "Đã khóa"}</p>
                        </>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowViewModal(false)}>
                        Đóng
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Modal Sửa */}
            <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Chỉnh sửa thông tin</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group>
                            <Form.Label>Họ tên</Form.Label>
                            <Form.Control
                                type="text"
                                name="fullName"
                                value={editForm.fullName || ""}
                                onChange={handleEditChange}
                            />
                        </Form.Group>
                        <Form.Group>
                            <Form.Label>Email</Form.Label>
                            <Form.Control
                                type="email"
                                name="email"
                                value={editForm.email || ""}
                                onChange={handleEditChange}
                            />
                        </Form.Group>
                        <Form.Group>
                            <Form.Label>Trạng thái</Form.Label>
                            <Form.Control
                                as="select"
                                name="isActive"
                                value={editForm.isActive}
                                onChange={(e) => setEditForm(prev => ({
                                    ...prev,
                                    isActive: e.target.value === "true"
                                }))}
                            >
                                <option value="true">Đang hoạt động</option>
                                <option value="false">Đã khóa</option>
                            </Form.Control>
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowEditModal(false)}>
                        Hủy
                    </Button>
                    <Button variant="primary" onClick={handleSaveEdit}>
                        Lưu thay đổi
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default DepartmentMembers;
