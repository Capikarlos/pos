import { useState, useEffect } from 'react'; // 🎯 Agregamos useEffect
import { BuscadorGlobal } from '../components/ui/BuscadorGlobal';
import { TablaInventario } from '../components/inventario/TablaInventario';
import { PanelDetalles } from '../components/inventario/PanelDetalles';
import { AlertTriangle, PackageX, Settings2, MapPinOff, Plus } from 'lucide-react';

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

  // 🎯 1. Iniciamos el estado vacío
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);

  // 🎯 2. Extraemos los datos reales al cargar la página
  useEffect(() => {
    const cargarInventario = async () => {
      try {
        // Asegúrate de que el puerto coincida con tu FastAPI (generalmente 8000)
        const respuesta = await fetch('http://localhost:8000/api/inventario/');
        const json = await respuesta.json();

        if (json.status === "success") {
          setProductos(json.data);
        }
      } catch (error) {
        console.error("Error al cargar la base de datos:", error);
      } finally {
        setCargando(false);
      }
    };

    cargarInventario();
  }, []);


  const actualizarCampo = async (id, campo, valor) => {
    // 1. Actualización Optimista: Cambiamos la pantalla instantáneamente para que no se sienta lento
    setProductos(productos.map(p => p.id === id ? { ...p, [campo]: valor } : p));
    if (productoSeleccionado?.id === id) {
      setProductoSeleccionado(prev => ({ ...prev, [campo]: valor }));
    }

    // 2. Disparo silencioso a FastAPI (Solo si es un producto que ya existe en la BD)
    // Usamos > 0 porque los ingresos manuales nuevos temporales tienen IDs gigantes (Date.now())
    if (id < 1000000) {
      try {
        await fetch('http://localhost:8000/api/inventario/actualizar', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id_inventario: id,
            campo: campo,
            valor: valor
          })
        });
        // Opcional: Podrías poner un console.log aquí para confirmar que guardó.
      } catch (error) {
        console.error("Error de conexión al autoguardar:", error);
      }
    }
  };

  const productosFiltrados = productos.filter(p => {
    const coincide = p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (p.codigo_barras && p.codigo_barras.toLowerCase().includes(busqueda.toLowerCase())) ||
      (p.sku && p.sku.toLowerCase().includes(busqueda.toLowerCase()));
    if (filtroActivo === 'sin-precio') return coincide && p.precio_venta === 0;
    if (filtroActivo === 'sin-codigo') return coincide && !p.codigo_barras;
    if (filtroActivo === 'sin-ubicacion') return coincide && !p.ubicacion;
    return coincide;
  });

  const btnClass = (activo) => `
    flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors text-sm border
    ${activo ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}
  `;

  // 1. Agrega esta función arriba, junto a tus otros estados:
  const crearIngresoManual = () => {
    const nuevoProducto = {
      id: Date.now(), folio: null, fecha_folio: new Date().toISOString().split('T')[0],
      nombre: '', descripcion: '', sku: '', codigo_barras: '', talla: '', color: '',
      unidades: 1, tasa: 0, cantidad_inicial: 0, stock: 0, descuento_compra: 0,
      precio_compra: 0, precio_venta: 0, condicion: 'Nuevo', ubicacion: '', variantes: []
    };
    setProductos([nuevoProducto, ...productos]);
    setProductoSeleccionado(nuevoProducto); // Abre el panel automáticamente
  };

  const eliminarProducto = (id) => {
    const confirmacion = window.confirm("¿Estás seguro de eliminar esta fila del inventario?");
    if (confirmacion) {
      setProductos(productos.filter(p => p.id !== id));
      setProductoSeleccionado(null); // Cierra el panel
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

            <button className={btnClass(filtroActivo === 'todos')} onClick={() => setFiltroActivo('todos')}>Todos</button>
            <button className={btnClass(filtroActivo === 'sin-precio')} onClick={() => setFiltroActivo('sin-precio')}>
              <AlertTriangle size={16} className={filtroActivo === 'sin-precio' ? 'text-blue-600' : 'text-yellow-500'} /> Faltan Precios
            </button>
            <button className={btnClass(filtroActivo === 'sin-codigo')} onClick={() => setFiltroActivo('sin-codigo')}>
              <PackageX size={16} className={filtroActivo === 'sin-codigo' ? 'text-blue-600' : 'text-slate-400'} /> Sin Código
            </button>
            <button className={btnClass(filtroActivo === 'sin-ubicacion')} onClick={() => setFiltroActivo('sin-ubicacion')}>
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
          <TablaInventario // la tabla 
            productos={productosFiltrados}
            cols={cols}
            onUpdate={actualizarCampo}
            onRowClick={(prod) => setProductoSeleccionado(prod)}
          />
        )}

      </div>

      <PanelDetalles
      /*El Panel Lateral */
        producto={productoSeleccionado}
        catalogo={productos} /* Aquí le pasamos la base de datos a las sugerencias */
        onClose={() => setProductoSeleccionado(null)}
        onUpdate={actualizarCampo}
        onDelete={eliminarProducto} /* Función para borrar */
      />
    </div>
  );
}