import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Comments = () => {
    const [tasks, setTasks] = useState([]);
    const [selectedTaskId, setSelectedTaskId] = useState("");
    const [commentContent, setCommentContent] = useState("");
    const [comments, setComments] = useState([]);
    const [editingCommentId, setEditingCommentId] = useState(null);

    const API_BASE = "https://localhost:7150/api";
    const currentUserId = parseInt(localStorage.getItem("userId"));

    useEffect(() => {
        fetchTasks();
        fetchComments();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await axios.get(`${API_BASE}/Comments/tasks`);
            setTasks(res.data);
        } catch (error) {
            console.error("Lỗi khi tải công việc:", error);
        }
    };

    const fetchComments = async () => {
        try {
            const res = await axios.get(`${API_BASE}/Comments`);
            setComments(res.data);
        } catch (error) {
            console.error("Lỗi khi tải bình luận:", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const taskIdParsed = parseInt(selectedTaskId);
        if (!currentUserId || isNaN(taskIdParsed) || !commentContent.trim()) {
            toast.error("❌ Vui lòng nhập đầy đủ thông tin");
            return;
        }

        const payload = {
            taskId: taskIdParsed,
            userId: currentUserId,
            content: commentContent.trim(),
            createdAt: new Date().toISOString()
        };

        if (editingCommentId) {
            payload.commentId = editingCommentId;
        }

        try {
            if (editingCommentId) {
                await axios.put(`${API_BASE}/Comments/${editingCommentId}`, payload);
                toast.success("✅ Cập nhật bình luận thành công");
            } else {
                await axios.post(`${API_BASE}/Comments`, payload);
                toast.success("✅ Gửi bình luận thành công");
            }

            setCommentContent("");
            setSelectedTaskId("");
            setEditingCommentId(null);
            fetchComments();
        } catch (error) {
            toast.error(`❌ Lỗi: ${error.response?.data || error.message}`);
        }
    };

    const handleEdit = (comment) => {
        setEditingCommentId(comment.commentId);
        setSelectedTaskId(comment.taskId.toString());
        setCommentContent(comment.content);
    };

    const handleDelete = async (id) => {
        const confirm = window.confirm("Bạn có chắc chắn muốn xóa bình luận này?");
        if (!confirm) return;

        try {
            await axios.delete(`${API_BASE}/Comments/${id}`);
            toast.success("🗑 Bình luận đã được xóa");
            fetchComments();
        } catch (error) {
            toast.error(`❌ Lỗi khi xóa bình luận: ${error.response?.data || error.message}`);
        }
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <div className="container-fluid">
                    <div className="row mb-2">
                        <div className="col-sm-6">
                            <h1>Bình luận công việc</h1>
                        </div>
                        <div className="col-sm-6">
                            <ol className="breadcrumb float-sm-right">
                                <li className="breadcrumb-item"><a href="#">Trang chủ</a></li>
                                <li className="breadcrumb-item active">Bình luận</li>
                            </ol>
                        </div></div>
                </div>
            </section>

            <section className="content">
                <div className="container-fluid">
                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Danh sách bình luận theo công việc</h3>
                        </div>

                        <div className="card-body">
                            <table className="table table-bordered table-striped">
                                <thead className="thead-light">
                                    <tr>
                                        <th>#</th>
                                        <th>Công việc</th>
                                        <th>Người bình luận</th>
                                        <th>Nội dung</th>
                                        <th>Thời gian</th>
                                        <th>Hành động</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {comments.map((cmt, index) => {
                                        const date = new Date(cmt.createdAt);
                                        date.setHours(date.getHours() + 7);

                                        return (
                                            <tr key={cmt.commentId}>
                                                <td>{index + 1}</td>
                                                <td>{cmt.task?.taskName || "Không rõ"}</td>
                                                <td>{cmt.user?.fullName || "Ẩn danh"}</td>
                                                <td>{cmt.content}</td>
                                                <td>{date.toLocaleString("vi-VN")}</td>
                                                <td>
                                                    {cmt.userId === currentUserId && (
                                                        <>
                                                            <button
                                                                className="btn btn-sm btn-warning mr-2"
                                                                onClick={() => handleEdit(cmt)}
                                                            >
                                                                ✏️
                                                            </button>
                                                            <button
                                                                className="btn btn-sm btn-danger"
                                                                onClick={() => handleDelete(cmt.commentId)}
                                                            >
                                                                🗑
                                                            </button>
                                                        </>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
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
                                    <label>Nội dung bình luận</label>
                                    <textarea
                                        className="form-control"
                                        rows="3"
                                        placeholder="Nhập bình luận..."
                                        value={commentContent}
                                        onChange={(e) => setCommentContent(e.target.value)}
                                    />
                                </div>

                                <div className="d-flex gap-2">
                                    <button type="submit" className="btn btn-success">
                                        {editingCommentId ? "Cập nhật" : "Gửi bình luận"}
                                    </button>
                                    {editingCommentId && (
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={() => {
                                                setEditingCommentId(null);
                                                setCommentContent("");
                                                setSelectedTaskId("");
                                            }}
                                        >
                                            Hủy
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
            <ToastContainer position="top-right" autoClose={2000} hideProgressBar />
        </div>
    );
};

export default Comments;
