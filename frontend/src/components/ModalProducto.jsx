import { X, Image as ImageIcon, ShoppingCart } from 'lucide-react';
import ControlesCantidad from './ControlesCantidad';

export default function ModalProducto({ producto, cerrar, carrito, actualizarCantidad }) {
  if (!producto) return null;

  // Buscamos si ya lo tenemos en el carrito para mostrar los botones correctos
  const itemEnCarrito = carrito.find(item => item.id === producto.id);

  return (
    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={cerrar}>
      {/* Al dar clic dentro de la tarjeta blanca, no cerramos el modal */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
        
        <div className="h-48 bg-slate-100 flex flex-col items-center justify-center text-slate-400 relative">
          <button onClick={cerrar} className="absolute top-4 right-4 bg-white/80 p-2 rounded-full hover:bg-white text-slate-600 shadow-sm">
            <X size={20} />
          </button>
          <ImageIcon size={48} className="mb-2 opacity-50" />
          <span className="text-sm font-medium">Imagen del producto</span>
        </div>

        <div className="p-6">
<div className="flex gap-2 mb-3">
  <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded font-bold">SKU: {producto.sku}</span>
  <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-1 rounded font-bold">Stock: {producto.stock} pzas</span>
  <span className={`text-xs px-2 py-1 rounded font-bold ${
    producto.estado === 'Saldo' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
  }`}>
    {producto.estado}
  </span>
</div>
          
          <h2 className="text-2xl font-black text-slate-800 mb-2">{producto.nombre}</h2>
          <p className="text-slate-500 text-sm leading-relaxed mb-6">{producto.descripcion}</p>

          <div className="flex items-center justify-between border-t border-slate-100 pt-6">
            <div>
              <p className="text-sm text-slate-400 font-medium">Precio Venta</p>
              <p className="text-3xl font-black text-slate-800">${producto.precio_venta.toFixed(2)}</p>
            </div>
            
            {/* AQUÍ ESTÁ LA MAGIA DEL BOTÓN INTERCAMBIABLE */}
            {!itemEnCarrito ? (
              <button 
                onClick={() => actualizarCantidad(producto.id, 1, producto)}
                disabled={producto.stock === 0}
                className={`px-8 py-3 rounded-xl font-bold transition-all flex gap-2 items-center ${
                  producto.stock === 0 
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-200'
                }`}
              >
                <ShoppingCart size={20} /> {producto.stock === 0 ? 'Agotado' : 'Agregar al Ticket'}
              </button>
            ) : (
              <div className="scale-110 origin-right">
                <ControlesCantidad 
                  cantidad={itemEnCarrito.cantidad}
                  stockMaximo={producto.stock}
                  alSumar={() => actualizarCantidad(producto.id, 1)}
                  alRestar={() => actualizarCantidad(producto.id, -1)}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}