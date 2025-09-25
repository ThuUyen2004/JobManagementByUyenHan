import React, { useEffect, useState } from "react";
import axios from "axios";

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const fetchNotifications = async () => {
            const userId = localStorage.getItem("userId");
            if (!userId) return;

            try {
                const res = await axios.get(`https://localhost:7150/api/Notifications/user/${userId}`);
                setNotifications(res.data);
            } catch (error) {
                console.error("Lỗi khi tải thông báo:", error);
            }
        };

        fetchNotifications();
    }, []);

    const markAsRead = async (notificationId) => {
        try {
            await axios.put(`https://localhost:7150/api/Notifications/mark-read/${notificationId}`);

            setNotifications(prev =>
                prev.map(n =>
                    n.notificationId === notificationId ? { ...n, isRead: true } : n
                )
            );

            window.dispatchEvent(new Event("notification-updated"));
        } catch (error) {
            console.error("Lỗi khi đánh dấu đã đọc:", error);
        }
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <div className="container-fluid">
                    <div className="row mb-2">
                        <div className="col-sm-6">
                            <h1>Thông báo hệ thống</h1>
                        </div>
                        <div className="col-sm-6">
                            <ol className="breadcrumb float-sm-right">
                                <li className="breadcrumb-item"><a href="#">Trang chủ</a></li>
                                <li className="breadcrumb-item active">Thông báo</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </section>

            <section className="content">
                <div className="container-fluid">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Danh sách thông báo</h3>
                        </div>
                        <div className="card-body">
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Nội dung</th>
                                        <th>Thời gian</th>
                                        <th>Đã đọc</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {notifications.length === 0 ? (
                                        <tr><td colSpan="4" className="text-center">Không có thông báo</td></tr>
                                    ) : (
                                        notifications.map((noti, index) => (
                                            <tr key={noti.notificationId} className={noti.isRead ? 'text-muted' : ''}>
                                                <td>{index + 1}</td>
                                                <td>{noti.message}</td>
                                                <td>{new Date(noti.createdAt).toLocaleString()}</td>
                                                <td>
                                                    {noti.isRead ? (
                                                        <i className="fas fa-check text-success" title="Đã đọc"></i>
                                                    ) : (
                                                        <button
                                                            onClick={() => markAsRead(noti.notificationId)}
                                                            className="btn btn-sm btn-primary"
                                                        >
                                                            Đánh dấu đã đọc
                                                        </button>
                                                    )}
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
        </div>
    );
};

export default Notifications;
