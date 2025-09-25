import React, { useEffect, useState } from "react";
import axios from "axios";

const Profile = () => {
    const [user, setUser] = useState(null);
    const [editedUser, setEditedUser] = useState({
        fullName: "",
        email: "",
        phone: "",
        avatarUrl: ""
    });
    const [selectedFile, setSelectedFile] = useState(null);
    const [passwordData, setPasswordData] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
    });
    const API_BASE = "https://localhost:7150";

    useEffect(() => {
        const fetchUser = async () => {
            const userId = localStorage.getItem("userId");

            if (!userId) return;

            try {
                const res = await axios.get(`${API_BASE}/api/Profile/${userId}`);
                setUser(res.data);
                setEditedUser({
                    fullName: res.data.fullName || "",
                    email: res.data.email || "",
                    phone: res.data.phone || "",
                    avatarUrl: res.data.avatarUrl || ""
                });
            } catch (err) {
                console.error("Lỗi khi lấy thông tin người dùng:", err);
            }
        };

        fetchUser();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEditedUser((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedFile(reader.result);
                setEditedUser((prev) => ({
                    ...prev,
                    avatarUrl: reader.result
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        const userId = localStorage.getItem("userId");

        try {
            await axios.put(`${API_BASE}/api/Profile/${userId}`, {
                userId: parseInt(userId),
                fullName: editedUser.fullName,
                email: editedUser.email,
                phone: editedUser.phone,
                avatarUrl: editedUser.avatarUrl
            });
            alert("Cập nhật thông tin thành công!");
        } catch (err) {
            console.error("Lỗi khi cập nhật thông tin:", err);
            alert("Cập nhật thất bại!");
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        const userId = localStorage.getItem("userId");

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            alert("Mật khẩu mới không khớp!");
            return;
        }

        try {
            await axios.put(`${API_BASE}/api/Profile/ChangePassword/${userId}`, passwordData);
            alert("Đổi mật khẩu thành công!");
        } catch (err) {
            console.error("Lỗi khi đổi mật khẩu:", err);
            alert("Đổi mật khẩu thất bại!");
        }
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <div className="container-fluid">
                    <div className="row mb-2">
                        <div className="col-sm-6">
                            <h1>Hồ sơ cá nhân</h1>
                        </div>
                        <div className="col-sm-6">
                            <ol className="breadcrumb float-sm-right">
                                <li className="breadcrumb-item"><a href="#">Trang chủ</a></li>
                                <li className="breadcrumb-item active">Hồ sơ cá nhân</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </section>

            <section className="content">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-md-4">
                            <div className="card card-primary card-outline">
                                <div className="card-body box-profile text-center">
                                    {user ? (
                                        <>
                                            <img
                                                className="profile-user-img img-fluid img-circle"
                                                src={selectedFile || user.avatarUrl || "https://via.placeholder.com/150"}
                                                alt="User profile"
                                            />
                                            <h3 className="profile-username">{user.fullName}</h3>
                                            <p className="text-muted">Vai trò: {user.role?.roleName || "Chưa rõ"}</p>
                                            <p className="text-muted">Phòng ban: {user.department?.departmentName || "Chưa rõ"}</p>
                                        </>
                                    ) : (
                                        <p>Đang tải thông tin...</p>
                                    )}
                                </div>
                            </div>

                            <div className="card">
                                <div className="card-header">
                                    <h3 className="card-title">Đổi mật khẩu</h3>
                                </div>
                                <div className="card-body">
                                    <form onSubmit={handleChangePassword}>
                                        <div className="form-group">
                                            <label>Mật khẩu cũ</label>
                                            <input
                                                type="password"
                                                name="oldPassword"
                                                className="form-control"
                                                placeholder="Nhập mật khẩu cũ"
                                                value={passwordData.oldPassword}
                                                onChange={handlePasswordChange}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Mật khẩu mới</label>
                                            <input
                                                type="password"
                                                name="newPassword"
                                                className="form-control"
                                                placeholder="Nhập mật khẩu mới"
                                                value={passwordData.newPassword}
                                                onChange={handlePasswordChange}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Nhập lại mật khẩu</label>
                                            <input
                                                type="password"
                                                name="confirmPassword"
                                                className="form-control"
                                                placeholder="Nhập lại mật khẩu mới"
                                                value={passwordData.confirmPassword}
                                                onChange={handlePasswordChange}
                                            />
                                        </div>
                                        <button type="submit" className="btn btn-danger">Đổi mật khẩu</button>
                                    </form>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-8">
                            <div className="card">
                                <div className="card-header">
                                    <h3 className="card-title">Chỉnh sửa thông tin</h3>
                                </div>
                                <div className="card-body">
                                    {user ? (
                                        <form onSubmit={handleSave}>
                                            <div className="form-row">
                                                <div className="form-group col-md-6">
                                                    <label>Họ tên</label>
                                                    <input
                                                        type="text"
                                                        name="fullName"
                                                        className="form-control"
                                                        value={editedUser.fullName}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className="form-group col-md-6">
                                                    <label>Email</label>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        className="form-control"
                                                        value={editedUser.email}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                            </div>
                                            <div className="form-row">
                                                <div className="form-group col-md-6">
                                                    <label>Số điện thoại</label>
                                                    <input
                                                        type="text"
                                                        name="phone"
                                                        className="form-control"
                                                        value={editedUser.phone}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                                <div className="form-group col-md-6">
                                                    <label>Ảnh đại diện</label>
                                                    <input
                                                        type="file"
                                                        className="form-control-file"
                                                        accept="image/*"
                                                        onChange={handleImageChange}
                                                    />
                                                </div>
                                            </div>
                                            <button type="submit" className="btn btn-primary">
                                                Lưu thay đổi
                                            </button>
                                        </form>
                                    ) : (
                                        <p>Đang tải dữ liệu...</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Profile;
