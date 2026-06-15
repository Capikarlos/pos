import { useState } from 'react';
import { Search, ShoppingCart } from 'lucide-react';
import TicketVenta from '../components/TicketVenta';
import ModalProducto from '../components/ModalProducto';
import ControlesCantidad from '../components/ControlesCantidad';
import ModalCobroEfectivo from '../components/ModalCobroEfectivo';

const baseDeDatosSimulada = [
  { id: 1, sku: '0617667', codigo_barras: '750100111', nombre: 'KÉTCHUP 2/1 KG HEINZ', precio_venta: 105.00, stock: 12, estado: 'Nuevo', descripcion: 'Paquete doble de salsa cátsup Heinz.' },
  { id: 2, sku: '0683658', codigo_barras: '750100222', nombre: 'PANTALÓN DAMA MODER', precio_venta: 499.00, stock: 5, estado: 'Saldo', descripcion: 'Pantalón de vestir para dama marca Moder Ambition.' },
  // ... agrega estado: 'Nuevo' o 'Saldo' a los demás
];


export default function Caja() {
  const [carrito, setCarrito] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [modalEfectivoAbierto, setModalEfectivoAbierto] = useState(false);

  const termino = busqueda.toLowerCase().trim();
  const productosFiltrados = baseDeDatosSimulada.filter((p) => 
    p.nombre.toLowerCase().includes(termino) || p.sku.includes(termino) || p.codigo_barras.includes(termino)
  );

  // LÓGICA BLINDADA: Valida que no se pase del stock real
  const actualizarCantidad = (idProducto, cambio, productoCompleto = null) => {
    setCarrito((carritoActual) => {
      const existe = carritoActual.find(item => item.id === idProducto);
      const stockDisponible = existe ? existe.stock : (productoCompleto?.stock || 0);

      // Si es nuevo, intentamos agregarlo
      if (!existe && cambio > 0 && productoCompleto) {
        if (cambio > stockDisponible) return carritoActual; // No hay stock suficiente
        return [...carritoActual, { ...productoCompleto, cantidad: 1 }];
      }

      // Si ya existe, calculamos la nueva cantidad
      return carritoActual.map(item => {
        if (item.id === idProducto) {
          const nuevaCantidad = item.cantidad + cambio;
          if (nuevaCantidad > item.stock) return item; // Freno de emergencia por si falla la UI
          return nuevaCantidad > 0 ? { ...item, cantidad: nuevaCantidad } : null;
        }
        return item;
      }).filter(Boolean);
    });
  };

  const manejarTeclado = (e) => {
    if (e.key === 'Enter' && productosFiltrados.length > 0) {
      actualizarCantidad(productosFiltrados[0].id, 1, productosFiltrados[0]);
      setBusqueda("");
    }
  };

  const total = carrito.reduce((acc, item) => acc + (item.precio_venta * item.cantidad), 0);
  const subtotalDesglosado = total / 1.16;
  const ivaDesglosado = total - subtotalDesglosado;

  const finalizarVenta = (montoRecibido, cambio) => {
  // Aquí es donde en el futuro llamaremos a Python/FastAPI para guardar en la Base de Datos
  alert(`¡Venta procesada con éxito!\n\nCobrado: $${total.toFixed(2)}\nRecibido: $${montoRecibido}\nCambio: $${cambio.toFixed(2)}`);
  
  // Limpiamos la caja para el siguiente cliente
  setCarrito([]);
  setBusqueda("");
  setModalEfectivoAbierto(false);
};

  return (
    <div className="flex gap-6 h-[calc(100vh-8rem)] relative">
      
      {/* PANEL IZQUIERDO */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div className="relative">
            <Search className="absolute left-4 top-3.5 text-slate-400" size={20} />
            <input 
              type="text" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} onKeyDown={manejarTeclado}
              placeholder="Escanea el código, o teclea el nombre del artículo..." 
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              autoFocus
            />
          </div>
        </div>

        <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-y-auto">
          {productosFiltrados.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <p className="text-lg font-medium">No se encontraron productos</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {productosFiltrados.map((prod) => {
                const itemEnCarrito = carrito.find(item => item.id === prod.id);

                return (
                  <div key={prod.id} className="bg-white border border-slate-200 rounded-xl hover:shadow-md transition-all group flex flex-col overflow-hidden h-44">
                    <div className="p-4 flex-1 cursor-pointer bg-slate-50/50 hover:bg-slate-100" onClick={() => setProductoSeleccionado(prod)}>
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-[10px] text-slate-400 font-bold tracking-wider">
                          SKU: {prod.sku}
                        </p>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                            prod.estado === 'Saldo'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {prod.estado}
                        </span>
                      </div>
                      <p className="font-bold text-slate-700 text-sm leading-tight group-hover:text-blue-600">{prod.nombre}</p>
                      <p className="font-black text-xl text-slate-800 mt-2">${prod.precio_venta.toFixed(2)}</p>
                    </div>
                    
                    <div className="p-3 border-t border-slate-100 bg-white flex justify-center">
                      {!itemEnCarrito ? (
                        <button 
                          onClick={() => actualizarCantidad(prod.id, 1, prod)}
                          disabled={prod.stock === 0}
                          className={`w-full flex items-center justify-center gap-2 font-bold py-2 rounded-lg text-sm transition-colors ${
                            prod.stock === 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-slate-100 text-blue-600 hover:bg-blue-600 hover:text-white'
                          }`}
                        >
                          <ShoppingCart size={16} /> {prod.stock === 0 ? 'Agotado' : 'Agregar'}
                        </button>
                      ) : (
                        <ControlesCantidad 
                            cantidad={itemEnCarrito.cantidad} 
                            stockMaximo={prod.stock}
                            alSumar={() => actualizarCantidad(prod.id, 1)} 
                            alRestar={() => actualizarCantidad(prod.id, -1)}
                            claseExtra="w-full py-1.5" /* <-- ESTA ES LA MAGIA QUE LO ESTIRA */
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* PANEL DERECHO: El Ticket */}
      <TicketVenta 
        carrito={carrito} 
        actualizarCantidad={actualizarCantidad} 
        total={total} subtotal={subtotalDesglosado} iva={ivaDesglosado} 
        abrirModal={setProductoSeleccionado}
        abrirModalEfectivo={() => setModalEfectivoAbierto(true)} // <-- Nuevo
      />

      {/* Modal de Detalles de Producto */}
      <ModalProducto 
        producto={productoSeleccionado} cerrar={() => setProductoSeleccionado(null)}
        carrito={carrito} actualizarCantidad={actualizarCantidad}
      />

      {/* <-- NUEVO: Modal de Cobro en Efectivo --> */}
      {modalEfectivoAbierto && (
        <ModalCobroEfectivo 
          total={total}
          cerrar={() => setModalEfectivoAbierto(false)}
          procesarVenta={finalizarVenta}
        />
      )}

    </div>
  );
}