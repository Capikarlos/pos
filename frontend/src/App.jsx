import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { ProtectedRoute } from './components/ProtectedRoute';

// Importamos tus páginas (Asegúrate de tener estos archivos creados en src/pages/)
import Caja from './pages/Caja';
import Inventario from './pages/Inventario';
// import Login from './pages/Login';
import CargaXML from './pages/CargaXML';

function App() {
  // SIMULACIÓN DE SESIÓN (Después lo conectaremos a tu base de datos)
  // Cambia 'Admin' por 'Cajero' o null para probar cómo el sistema te bloquea o te deja pasar.
  const [userRole, setUserRole] = useState('Admin'); // 'Admin', 'Cajero' o null

  return (
    <Router>
      <Routes>

        {/* RUTA PÚBLICA */}
        {/* <Route path="/login" element={<Login setUserRole={setUserRole} />} /> */}

        {/* ZONA DE CAJEROS Y ADMINS (Punto de Venta) */}
        <Route
          path="/caja"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Cajero']} userRole={userRole}>
              <Caja />
            </ProtectedRoute>
          }
        />

        {/* ZONA EXCLUSIVA DE ADMINISTRADORES (Inventario y Facturas) */}
        <Route
          path="/inventario"
          element={
            <ProtectedRoute allowedRoles={['Admin']} userRole={userRole}>
              <Inventario />
            </ProtectedRoute>
          }
        />

        <Route
          path="/subir-facturas"
          element={
            <ProtectedRoute allowedRoles={['Admin']} userRole={userRole}>
              <CargaXML />
            </ProtectedRoute>
          }
        />

        {/* REDIRECCIÓN POR DEFECTO */}
        {/* Si alguien entra a la raíz ("/") lo mandamos a su área correspondiente */}
        <Route
          path="/"
          element={<Navigate to={userRole === 'Admin' ? '/inventario' : '/caja'} replace />}
        />

      </Routes>
    </Router>
  );
}

export default App;