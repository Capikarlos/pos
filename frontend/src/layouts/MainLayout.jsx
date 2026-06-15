import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, Package, ShoppingCart, Settings, LogOut, User } from 'lucide-react';

export default function MainLayout() {
  const location = useLocation();

  // Función para pintar de azul el botón de la pantalla en la que estamos
  const linkClass = (path) => {
    const base = "flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ";
    return location.pathname === path
      ? base + "bg-blue-600 text-white"
      : base + "text-slate-400 hover:bg-slate-800 hover:text-white";
  };

  return (
    <div className="flex h-screen bg-slate-100">
      
      {/* ========================================== */}
      {/* 1. BARRA LATERAL (Sidebar)                 */}
      {/* ========================================== */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        {/* Logotipo del negocio */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <span className="text-xl font-black tracking-wider text-white">
            LA <span className="text-blue-500">BÓVEDA</span>
          </span>
        </div>

        {/* Menú de navegación */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <Link to="/" className={linkClass("/")}>
            <Home size={20} /> Inicio
          </Link>
          <Link to="/caja" className={linkClass("/caja")}>
            <ShoppingCart size={20} /> Punto de Venta
          </Link>
          <Link to="/inventario" className={linkClass("/inventario")}>
            <Package size={20} /> Inventario
          </Link>
          <Link to="/configuracion" className={linkClass("/configuracion")}>
            <Settings size={20} /> Configuración
          </Link>
        </nav>

        {/* Botón de salir */}
        <div className="p-4 border-t border-slate-800">
          <button className="flex items-center gap-3 px-4 py-3 w-full rounded-lg font-medium text-red-400 hover:bg-red-500/10 transition-colors">
            <LogOut size={20} /> Cerrar Turno
          </button>
        </div>
      </aside>

      {/* ========================================== */}
      {/* 2. ÁREA PRINCIPAL                          */}
      {/* ========================================== */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Barra superior (Top Bar) */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-700">Sucursal Principal</h2>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-bold text-slate-700">Administrador</p>
              <p className="text-xs text-slate-500">Caja Abierta</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <User size={20} />
            </div>
          </div>
        </header>

        {/* Contenido Dinámico (Aquí cambiarán las pantallas) */}
        <main className="flex-1 overflow-y-auto p-8">
          {/* Outlet es el "hueco" donde React Router inyectará las diferentes pantallas */}
          <Outlet /> 
        </main>

      </div>
    </div>
  );
}