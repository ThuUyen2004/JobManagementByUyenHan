import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import axios from "axios";
import './SideBar.css'; // dùng lại file CSS đã chuyển bên dưới

const Sidebar = () => {
    const [notificationCount, setNotificationCount] = useState(0);

    const user = JSON.parse(localStorage.getItem("user"));
    const userId = localStorage.getItem("userId");
    const role = user?.role || "";

    const isAdmin = role === "Admin";
    const isManager = role === "Manager";
    const isEmployee = role === "Staff";

    useEffect(() => {
        const fetchUnreadCount = async () => {
            if (!userId) return;
            try {
                const res = await axios.get(`https://localhost:7150/api/Notifications/unread-count/${userId}`);
                setNotificationCount(res.data);
            } catch (error) {
                console.error("Lỗi khi lấy số thông báo chưa đọc:", error);
            }
        };

        // Gọi lần đầu khi component mount
        fetchUnreadCount();

        // Sự kiện global khi người dùng đã xem thông báo
        const handleNotificationRead = () => {
            fetchUnreadCount(); // load lại số lượng
        };
        window.addEventListener("notification-updated", handleNotificationRead);

        // Cập nhật theo thời gian nếu có cờ localStorage
        const interval = setInterval(() => {
            if (localStorage.getItem("notificationRead") === "true") {
                fetchUnreadCount();
                localStorage.removeItem("notificationRead");
            }
        }, 1000);

        return () => {
            clearInterval(interval);
            window.removeEventListener("notification-updated", handleNotificationRead);
        };
    }, [userId]);

    return (
        <aside className="main-sidebar sidebar-dark-primary elevation-4">
            {/* Logo */}
            <NavLink to="/" className="brand-link">
                <img
                    src="public/dist/img/logohihi.png"
                    alt="Logo"
                    className="brand-image img-circle elevation-3"
                    style={{ opacity: '.8' }}
                />
                <span className="brand-text font-weight-light">JobManagement</span>
            </NavLink>

            <div className="sidebar">
                <div className="user-panel mt-3 pb-3 mb-3 d-flex">
                    <div className="image">
                        <img src="/dist/img/user2-160x160.jpg" className="img-circle elevation-2" alt="User" />
                    </div>
                    <div className="info">
                        <NavLink to="/profile" className="d-block">{user?.email || 'Username'}</NavLink>
                    </div>
                  
                </div>

                {/* Menu */}
                <nav className="mt-2">
                    <ul className="nav nav-pills nav-sidebar flex-column" data-widget="treeview" role="menu">
                        {/* Chung cho tất cả */}
                        <li className="nav-item">
                            <NavLink to="/dashboard" className="nav-link">
                                <i className="nav-icon fas fa-home"></i>
                                <p>Dashboard</p>
                            </NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/calendar" className="nav-link">
                                <i className="nav-icon fas fa-calendar-alt"></i>
                                <p>Lịch công việc</p>
                            </NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/profile" className="nav-link">
                                <i className="nav-icon fas fa-user"></i>
                                <p>Hồ sơ cá nhân</p>
                            </NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/notifications" className="nav-link d-flex align-items-center justify-content-between">
                                <div>
                                    <i className="nav-icon fas fa-bell"></i>
                                    <span> Thông báo</span>
                                </div>
                                {notificationCount > 0 && (
                                    <span className="badge badge-danger right" style={{ fontSize: '0.8rem' }}>
                                        {notificationCount}
                                    </span>
                                )}
                            </NavLink>

                        </li>

                        {/* Admin */}
                        {isAdmin && (
                            <>
                                <li className="nav-header nav-header-custom">Quản trị hệ thống</li>
                                <li className="nav-item">
                                    <NavLink to="/users" className="nav-link">
                                        <i className="nav-icon fas fa-users-cog"></i>
                                        <p>Quản lý người dùng</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/departments" className="nav-link">
                                        <i className="nav-icon fas fa-sitemap"></i>
                                        <p>Quản lý phòng ban</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/roles" className="nav-link">
                                        <i className="nav-icon fas fa-user-shield"></i>
                                        <p>Phân quyền hệ thống</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/projects" className="nav-link">
                                        <i className="nav-icon fas fa-project-diagram"></i>
                                        <p>Quản lý Project</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/admin-tasks" className="nav-link">
                                        <i className="nav-icon fas fa-tasks"></i>
                                        <p>Giao việc cho phòng</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/staff-list" className="nav-link">
                                        <i className="nav-icon fas fa-id-badge"></i>
                                        <p>Danh sách nhân viên</p>
                                    </NavLink>
                                </li>
                                {/* <li className="nav-item">
                                    <NavLink to="/reports" className="nav-link">
                                        <i className="nav-icon fas fa-chart-pie"></i>
                                        <p>Báo cáo tổng thể</p>
                                    </NavLink>
                                </li>*/}
                            </>
                        )}

                        {/* Manager */}
                        {isManager && (
                            <>
                                <li className="nav-header nav-header-custom">Công việc trưởng phòng</li>
                                <li className="nav-item">
                                    <NavLink to="/manager-incoming" className="nav-link">
                                        <i className="nav-icon fas fa-clipboard-check"></i>
                                        <p>Công việc được giao</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/manager-subtasks" className="nav-link">
                                        <i className="nav-icon fas fa-code-branch"></i>
                                        <p>Phân chia công việc</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/progress" className="nav-link">
                                        <i className="nav-icon fas fa-spinner"></i>
                                        <p>Theo dõi tiến độ</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/department-members" className="nav-link">
                                        <i className="nav-icon fas fa-user-friends"></i>
                                        <p>Nhân viên trong phòng</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/comments" className="nav-link">
                                        <i className="nav-icon fas fa-comments"></i>
                                        <p>Bình luận công việc</p>
                                    </NavLink>
                                </li> <li className="nav-item">
                                    <NavLink to="/attachments" className="nav-link">
                                        <i className="nav-icon fas fa-paperclip"></i>
                                        <p>Tài liệu đính kèm</p>
                                    </NavLink>
                                </li>
                               
                                {/* <li className="nav-item">
                                    <NavLink to="/reports" className="nav-link">
                                        <i className="nav-icon fas fa-chart-pie"></i>
                                        <p>Báo cáo tổng thể</p>
                                    </NavLink>
                                </li>*/}
                            </>
                        )}

                        {/* Staff */}
                        {isEmployee && (
                            <>
                                <li className="nav-header nav-header-custom">Công việc cá nhân</li>
                                <li className="nav-item">
                                    <NavLink to="/my-tasks" className="nav-link">
                                        <i className="nav-icon fas fa-tasks"></i>
                                        <p>Công việc của tôi</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/my-progress" className="nav-link">
                                        <i className="nav-icon fas fa-chart-line"></i>
                                        <p>Tiến độ công việc</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/comments" className="nav-link">
                                        <i className="nav-icon fas fa-comments"></i>
                                        <p>Bình luận công việc</p>
                                    </NavLink>
                                </li>
                                <li className="nav-item">
                                    <NavLink to="/attachments" className="nav-link">
                                        <i className="nav-icon fas fa-paperclip"></i>
                                        <p>Tài liệu đính kèm</p>
                                    </NavLink>
                                </li>
                                {/*<li className="nav-item">
                                    <NavLink to="/reports" className="nav-link">
                                        <i className="nav-icon fas fa-chart-pie"></i>
                                        <p>Báo cáo tổng thể</p>
                                    </NavLink>
                                </li>
                                */}
                            </>
                        )}
                        <li className="nav-item">
                            <a
                                href="#"
                                className="nav-link"
                                onClick={(e) => {
                                    e.preventDefault();
                                    localStorage.removeItem('token');
                                    localStorage.removeItem('user');
                                    window.location.href = '/login';
                                }}
                            >
                                <i className="nav-icon fas fa-sign-out-alt"></i>
                                <p>Đăng xuất</p>
                            </a>
                        </li>
                    </ul>
                </nav>
            </div>
        </aside>
    );
};

export default Sidebar;
