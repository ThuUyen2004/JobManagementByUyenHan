import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './LoginPage.css'; // dùng lại file CSS đã chuyển bên dưới

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user?.role === 'Admin') navigate('/dashboard');
        else if (user?.role === 'Manager') navigate('/manager-incoming');
        else if (user?.role === 'Staff') navigate('/my-tasks');
    }, [navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('https://localhost:7150/api/Auth/login', {
                email,
                password
            });

            const { token, userId, role, fullName } = response.data;
            localStorage.setItem('token', token);
            localStorage.setItem('userId', userId.toString());
            localStorage.setItem('role', role);
            localStorage.setItem('fullName', fullName);
            localStorage.setItem('user', JSON.stringify(response.data));

            alert('Đăng nhập thành công!');
            if (role === 'Admin') navigate('/dashboard');
            else if (role === 'Manager') navigate('/manager-incoming');
            else if (role === 'Staff') navigate('/my-tasks');
            else navigate('/login');
        } catch (err) {
            if (err.response?.status === 403) {
                setError('Tài khoản đã bị khóa.');
            } else if (err.response?.status === 401) {
                setError('Sai email hoặc mật khẩu.');
            } else {
                setError('Không thể kết nối đến máy chủ.');
            }
        }
    };

    return (
        <section className="body">
            <div className="container">
                <div className="login-box">
                    <div className="row">
                        <div className="col-sm-6">
                            <div className="logo">
                                <span className="logo-font">JobManagement</span>ByUyenHan
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-sm-6">
                            <h3 className="header-title">LOGIN</h3>
                            <form className="login-form" onSubmit={handleLogin}>
                                <div className="form-group">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <input
                                        type="password"
                                        className="form-control"
                                        placeholder="Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                {/*    <a href="#!" className="forgot-password">Forgot Password?</a>*/}
                                </div>
                                <div className="form-group">
                                    <button className="btn btn-primary btn-block" type="submit">LOGIN</button>
                                </div>
                                {error && <div style={{ color: 'red', textAlign: 'center' }}>{error}</div>}
                               
                            </form>
                        </div>

                        <div className="col-sm-6 hide-on-mobile">
                            <div id="demo" className="carousel slide" data-ride="carousel">
                                <ul className="carousel-indicators">
                                    <li data-target="#demo" data-slide-to="0" className="active"></li>
                                    <li data-target="#demo" data-slide-to="1"></li>
                                </ul>
                                <div className="carousel-inner">
                                    <div className="carousel-item active">
                                        <div className="slider-feature-card">
                                            <img src="https://i.imgur.com/YMn8Xo1.png" alt="" />
                                            <h3>Chào mừng</h3>
                                            <p>Hãy sử dụng email và mật khẩu để đăng nhập.</p>
                                        </div>
                                    </div>
                                    <div className="carousel-item">
                                        <div className="slider-feature-card">
                                            <img src="https://i.imgur.com/Yi5KXKM.png" alt="" />
                                            <h3>Truy cập an toàn</h3>
                                            <p>Giữ thông tin đăng nhập của bạn an toàn và bảo mật.</p>
                                        </div>
                                    </div>
                                </div>

                                <a className="carousel-control-prev" href="#demo" data-slide="prev">
                                    <span className="carousel-control-prev-icon"></span>
                                </a>
                                <a className="carousel-control-next" href="#demo" data-slide="next">
                                    <span className="carousel-control-next-icon"></span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default LoginPage;
