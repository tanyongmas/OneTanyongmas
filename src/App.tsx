import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { PortalHomePage } from './pages/PortalHomePage';
import { AppViewerPage } from './pages/AppViewerPage';
import { AdminPage } from './pages/AdminPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* หน้าหลักและตัวเปิดแอป: เข้าถึงได้ทั้ง admin, mayor, deputy_mayor */}
          <Route element={<ProtectedRoute allowedRoles={['admin', 'mayor', 'deputy_mayor']} />}>
            <Route path="/" element={<PortalHomePage />} />
            <Route path="/app/:id" element={<AppViewerPage />} />
          </Route>

          {/* หน้าจัดการระบบ: เฉพาะ admin */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
