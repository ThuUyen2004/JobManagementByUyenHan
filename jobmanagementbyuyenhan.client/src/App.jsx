import React from 'react';
import { useLocation, Navigate, BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

import Dashboard from './pages/Dashboard/Dashboard';
import Calendar from './pages/CalendarPage/CalendarPage';
import Profile from './pages/Profile/Profile';
import Users from './pages/Users/Users';
import Departments from './pages/Departments/Departments';
import Roles from './pages/Roles/Roles';
import Projects from './pages/Projects/Projects';
import AdminTasks from './pages/AdminTasks/AdminTasks';
import StaffList from './pages/StaffList/StaffList';
import Reports from './pages/Reports/Reports';
import ManagerIncoming from './pages/ManagerIncoming/ManagerIncoming';
import ManagerSubtasks from './pages/ManagerSubtasks/ManagerSubtasks';
import Progress from './pages/Progress/Progress';
import DepartmentMembers from './pages/DepartmentMembers/DepartmentMembers';
import DepartmentReport from './pages/DepartmentReport/DepartmentReport';
import MyTasks from './pages/MyTasks/MyTasks';
import MyProgress from './pages/MyProgress/MyProgress';
import Comments from './pages/Comments/Comments';
import Attachments from './pages/Attachments/Attachments';
import Notifications from './pages/Notifications/Notifications';
import LoginPage from './pages/LoginPage/LoginPage';

const App = () => {
    const location = useLocation();
    const isLoginPage = location.pathname === '/login';

    const token = localStorage.getItem('token');
    const isLoggedIn = !!token;

    return (
        <>
            <Preloader />

            {isLoginPage ? (
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                </Routes>
            ) : isLoggedIn ? (
                <div className="wrapper">
                    <Navbar />
                    <Sidebar />
                    <Routes>
                        <Route path="/" element={<Navigate to="/dashboard" />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/calendar" element={<Calendar />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/users" element={<Users />} />
                        <Route path="/departments" element={<Departments />} />
                        <Route path="/roles" element={<Roles />} />
                        <Route path="/projects" element={<Projects />} />
                        <Route path="/admin-tasks" element={<AdminTasks />} />
                        <Route path="/staff-list" element={<StaffList />} />
                        <Route path="/reports" element={<Reports />} />
                        <Route path="/manager-incoming" element={<ManagerIncoming />} />
                        <Route path="/manager-subtasks" element={<ManagerSubtasks />} />
                        <Route path="/progress" element={<Progress />} />
                        <Route path="/department-members" element={<DepartmentMembers />} />
                        <Route path="/department-report" element={<DepartmentReport />} />
                        <Route path="/my-tasks" element={<MyTasks />} />
                        <Route path="/my-progress" element={<MyProgress />} />
                        <Route path="/comments" element={<Comments />} />
                        <Route path="/attachments" element={<Attachments />} />
                        <Route path="/notifications" element={<Notifications />} />
                    </Routes>
                    <Footer />
                </div>
            ) : (
                <Navigate to="/login" replace />
            )}
        </>
    );
};

export default App;
