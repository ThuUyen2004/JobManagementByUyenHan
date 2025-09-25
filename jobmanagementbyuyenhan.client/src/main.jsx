import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // 👈 thêm dòng này
import './index.css'
import App from './App.jsx'
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "admin-lte/dist/css/adminlte.min.css";

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <BrowserRouter> {/* 👈 bọc App ở đây */}
            <App />
        </BrowserRouter>
    </StrictMode>,
)
