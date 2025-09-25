// Frontend: Attachments.js (có thể đổi tên file nếu cần)

import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Attachments = () => {
    const [attachments, setAttachments] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [selectedTaskId, setSelectedTaskId] = useState("");
    const API_BASE = "https://localhost:7150/api";
    const currentUserId = parseInt(localStorage.getItem("userId"));
    //  const [editingAttachmentId, setEditingAttachmentId] = useState(null);

    useEffect(() => {
        fetchAttachments();
        fetchTasks();
    }, []);

    const fetchAttachments = async () => {
        try {
            const res = await axios.get(`${API_BASE}/Attachments`);
            setAttachments(res.data);
        } catch (err) {
            console.error("Lỗi khi tải tệp đính kèm:", err);
        }
    };

    const fetchTasks = async () => {
        try {
            const res = await axios.get(`${API_BASE}/Attachments/tasks`);
            setTasks(res.data);
        } catch (error) {
            console.error("Lỗi khi tải công việc:", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const fileInput = document.querySelector('input[type="file"]');
        const file = fileInput?.files?.[0];

        if (!selectedTaskId) {
            toast.error("⚠️ Vui lòng chọn công việc");
            return;
        }

        if (!file) {
            toast.error("⚠️ Vui lòng chọn tệp để tải lên");
            return;
        }

        const formData = new FormData();
        formData.append("taskId", selectedTaskId);
        formData.append("uploadedBy", currentUserId);
        formData.append("file", file);

        try {
            await axios.post(`${API_BASE}/Attachments`, formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            toast.success("✅ Tải tệp thành công");
            setSelectedTaskId("");
            fileInput.value = "";
            fetchAttachments();
        } catch (error) {
            toast.error(`❌ Lỗi: ${error.response?.data || error.message}`);
        }
    };

    const handleDelete = async (id) => {
        const confirm = window.confirm("Bạn có chắc chắn muốn xóa tệp này?");
        if (!confirm) return;

        try {
            await axios.delete(`${API_BASE}/Attachments/${id}`);
            toast.success("🗑 Tệp đã được xóa");
            fetchAttachments();
        } catch (error) {
            toast.error(`❌ Lỗi khi xóa tệp: ${error.response?.data || error.message}`);
        }
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <div className="container-fluid">
                    <div className="row mb-2">
                        <div className="col-sm-6">
                            <h1>Quản lý tệp đính kèm</h1>
                        </div>
                        <div className="col-sm-6">
                            <ol className="breadcrumb float-sm-right">
                                <li className="breadcrumb-item"><a href="#">Trang chủ</a></li>
                                <li className="breadcrumb-item active">Tệp đính kèm</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </section>

            <section className="content">
                <div className="container-fluid">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Danh sách tệp đính kèm theo công việc</h3>
                        </div>
                        <div className="card-body">
                            <table className="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Tên công việc</th>
                                        <th>Tên tệp</th>
                                        <th>Người tải lên</th>
                                        <th>Ngày tải lên</th>
                                        <th>Hành động</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {attachments.map((file, index) => (
                                        <tr key={file.attachmentId}>
                                            <td>{index + 1}</td>
                                            <td>{file.task?.taskName || "Không rõ"}</td>
                                            <td>
                                                {file.filePath?.split("/").pop()}
                                            </td>

                                            <td>{file.uploadedByNavigation?.fullName || "Ẩn danh"}</td>
                                            <td>{new Date(file.uploadedAt).toLocaleString("vi-VN")}</td>
                                            <td>
                                                <a
                                                    href={`https://localhost:7150/api/Attachments/download/${file.filePath.split("/").pop()}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    Tải xuống
                                                </a>


                                                {" "}
                                                {file.uploadedBy === currentUserId && (
                                                    <button
                                                        className="btn btn-sm btn-danger ml-1"
                                                        onClick={() => handleDelete(file.attachmentId)}
                                                    >
                                                        🗑
                                                    </button>
                                                )}
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="card-footer">
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Chọn công việc</label>
                                    <select
                                        className="form-control"
                                        value={selectedTaskId}
                                        onChange={(e) => setSelectedTaskId(e.target.value)}
                                    >
                                        <option value="">-- Chọn công việc --</option>
                                        {tasks.map(task => (
                                            <option key={task.taskId} value={task.taskId}>
                                                {task.taskName}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Tải tệp lên</label>
                                    <input
                                        type="file"
                                        className="form-control-file"
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary">
                                    Tải lên
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
            <ToastContainer position="top-right" autoClose={2000} hideProgressBar />
        </div>
    );
};

export default Attachments;