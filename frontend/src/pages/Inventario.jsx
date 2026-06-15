/**
 * Página principal de Inventario.
 * Orquesta la tabla, el panel lateral, los filtros y el buscador.
 * La comunicación con el backend se delega a la capa api/inventario.js.
 */
import { useState, useEffect } from 'react';
import { BuscadorGlobal } from '../components/ui/BuscadorGlobal';
import { TablaInventario } from '../components/inventario/TablaInventario';
import { PanelDetalles } from '../components/inventario/PanelDetalles';
import { AlertTriangle, PackageX, Settings2, MapPinOff, Plus } from 'lucide-react';
import { obtenerInventario, actualizarCampo as actualizarCampoAPI } from '../api/inventario';

export default function Inventario() {
  const [busqueda, setBusqueda] = useState('');
  const [filtroActivo, setFiltroActivo] = useState('todos');
  const [menuColumnasAbierto, setMenuColumnasAbierto] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);

  const [cols, setCols] = useState({
    folio: true, oficial: true, barras: true, sku: true, tallaColor: true,
    cantidades: true, tasa: true, descuento: true, costo: true, venta: true,
    ubicacion: true, condicion: true
  });

  const toggleCol = (col) => setCols(prev => ({ ...prev, [col]: !prev[col] }));

  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);

  /** Carga el inventario desde la BD al montar la página */
  useEffect(() => {
    const cargarInventario = async () => {
      try {
        const datos = await obtenerInventario();
        setProductos(datos);
      } catch (error) {
        console.error("Error al cargar la base de datos:", error);
      } finally {
        setCargando(false);
      }
    };

    cargarInventario();
  }, []);

  /**
   * Actualiza un campo de un producto de forma optimista y luego sincroniza con el backend.
   * @param {number} id - ID del registro de inventario.
   * @param {string} campo - Nombre del campo a actualizar.
   * @param {*} valor - Nuevo valor.
   */
  const actualizarCampo = async (id, campo, valor) => {
    // Actualización optimista
    setProductos(prev => prev.map(p => p.id === id ? { ...p, [campo]: valor } : p));
    if (productoSeleccionado?.id === id) {
      setProductoSeleccionado(prev => ({ ...prev, [campo]: valor }));
    }

    // Sincronización silenciosa con FastAPI (solo para productos ya persistidos en BD)
    if (id < 1000000) {
      try {
        await actualizarCampoAPI(id, campo, valor);
      } catch (error) {
        console.error("Error de conexión al autoguardar:", error);
      }
    }
  };

  /** Filtra productos por búsqueda de texto y filtro activo */
  const productosFiltrados = productos.filter(p => {
    const coincide = p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (p.codigo_barras && p.codigo_barras.toLowerCase().includes(busqueda.toLowerCase())) ||
      (p.sku && p.sku.toLowerCase().includes(busqueda.toLowerCase()));
    if (filtroActivo === 'sin-precio') return coincide && p.precio_venta === 0;
    if (filtroActivo === 'sin-codigo') return coincide && !p.codigo_barras;
    if (filtroActivo === 'sin-ubicacion') return coincide && !p.ubicacion;
    return coincide;
  });

  /** Genera las clases CSS para los botones de filtro */
  const claseBotonFiltro = (activo) => `
    flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors text-sm border
    ${activo ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}
  `;

  /** Crea un producto temporal para ingreso manual */
  const crearIngresoManual = () => {
    const nuevoProducto = {
      id: Date.now(), folio: null, fecha_folio: new Date().toISOString().split('T')[0],
      nombre: '', descripcion: '', sku: '', codigo_barras: '', talla: '', color: '',
      unidades: 1, tasa: 0, cantidad_inicial: 0, stock: 0, descuento_compra: 0,
      precio_compra: 0, precio_venta: 0, condicion: 'Nuevo', ubicacion: '', variantes: []
    };
    setProductos(prev => [nuevoProducto, ...prev]);
    setProductoSeleccionado(nuevoProducto);
  };

  /** Elimina un producto del inventario (con confirmación) */
  const eliminarProducto = (id) => {
    const confirmacion = window.confirm("¿Estás seguro de eliminar esta fila del inventario?");
    if (confirmacion) {
      setProductos(prev => prev.filter(p => p.id !== id));
      setProductoSeleccionado(null);
    }
  };

  return (
    <div className="p-8 font-sans bg-slate-50 min-h-screen relative">
      <div className="max-w-400 mx-auto">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Catálogo Maestro e Inventario</h1>

        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-6">
          <BuscadorGlobal valor={busqueda} onChange={setBusqueda} placeholder="Buscar por nombre, SKU o código..." />

          <div className="flex flex-wrap items-center gap-2">
            <button onClick={crearIngresoManual} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-colors shadow-sm text-sm">
              <Plus size={16} /> Nuevo Ingreso Manual
            </button>

            <button className={claseBotonFiltro(filtroActivo === 'todos')} onClick={() => setFiltroActivo('todos')}>Todos</button>
            <button className={claseBotonFiltro(filtroActivo === 'sin-precio')} onClick={() => setFiltroActivo('sin-precio')}>
              <AlertTriangle size={16} className={filtroActivo === 'sin-precio' ? 'text-blue-600' : 'text-yellow-500'} /> Faltan Precios
            </button>
            <button className={claseBotonFiltro(filtroActivo === 'sin-codigo')} onClick={() => setFiltroActivo('sin-codigo')}>
              <PackageX size={16} className={filtroActivo === 'sin-codigo' ? 'text-blue-600' : 'text-slate-400'} /> Sin Código
            </button>
            <button className={claseBotonFiltro(filtroActivo === 'sin-ubicacion')} onClick={() => setFiltroActivo('sin-ubicacion')}>
              <MapPinOff size={16} className={filtroActivo === 'sin-ubicacion' ? 'text-blue-600' : 'text-slate-400'} /> Sin Ubicación
            </button>

            <div className="relative ml-2">
              <button onClick={() => setMenuColumnasAbierto(!menuColumnasAbierto)} className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm font-semibold shadow-sm">
                <Settings2 size={16} /> Columnas
              </button>
              {menuColumnasAbierto && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 p-3 z-50 grid grid-cols-1 gap-2">
                  <div className="text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">Mostrar / Ocultar</div>
                  {Object.keys(cols).map((colKey) => (
                    <label key={colKey} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer hover:bg-slate-50 p-1 rounded">
                      <input type="checkbox" checked={cols[colKey]} onChange={() => toggleCol(colKey)} className="rounded text-blue-500 focus:ring-blue-500" />
                      {colKey.charAt(0).toUpperCase() + colKey.slice(1).replace(/([A-Z])/g, ' $1')}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {cargando ? (
          <div className="text-center p-10 text-slate-500 font-bold">Cargando base de datos...</div>
        ) : (
          <TablaInventario
            productos={productosFiltrados}
            cols={cols}
            onUpdate={actualizarCampo}
            onRowClick={(prod) => setProductoSeleccionado(prod)}
          />
        )}

      </div>

      <PanelDetalles
        producto={productoSeleccionado}
        catalogo={productos}
        onClose={() => setProductoSeleccionado(null)}
        onUpdate={actualizarCampo}
        onDelete={eliminarProducto}
      />
    </div>
  );
}