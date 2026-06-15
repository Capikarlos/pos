import { CreditCard, Banknote } from 'lucide-react';
import ControlesCantidad from './ControlesCantidad'; // Importamos tu nueva pieza



export default function TicketVenta({ carrito, actualizarCantidad, total, subtotal, iva, abrirModal, abrirModalEfectivo }) {
  return (
    <div className="w-96 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
      
      <div className="bg-slate-900 text-white p-4 text-center">
        <h3 className="font-bold tracking-wider">TICKET DE VENTA</h3>
        <p className="text-xs text-slate-400">Sucursal Tuxtepec • Caja 1</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {carrito.map((item) => {
          const ivaIndividual = item.precio_venta - (item.precio_venta / 1.16);

          return (
            <div key={item.id} className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div className="flex-1">
                {/* Hicimos el nombre clickeable para abrir la galería */}
                <p 
                  onClick={() => abrirModal(item)}
                  className="font-semibold text-sm text-slate-800 leading-tight mb-2 cursor-pointer hover:text-blue-600 transition-colors"
                >
                  {item.nombre}
                </p>
                
                <ControlesCantidad 
                  cantidad={item.cantidad}
                  stockMaximo={item.stock}
                  alSumar={() => actualizarCantidad(item.id, 1)}
                  alRestar={() => actualizarCantidad(item.id, -1)}
                />
              </div>

              <div className="text-right ml-4 flex flex-col items-end">
                <p className="font-bold text-slate-800">${(item.precio_venta * item.cantidad).toFixed(2)}</p>
                <p className="text-[10px] text-slate-400 mt-1">Incluye I.V.A: ${(ivaIndividual * item.cantidad).toFixed(2)}</p>
              </div>
            </div>
          );
        })}
        {carrito.length === 0 && <p className="text-center text-slate-400 text-sm mt-10">El ticket está vacío</p>}
      </div>

      {/* Los totales se mantienen igual */}
      <div className="bg-slate-50 p-6 border-t border-slate-200">
        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-slate-400 text-xs"><span>Subtotal (Base)</span><span>${subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between text-slate-400 text-xs"><span>I.V.A. (16%)</span><span>${iva.toFixed(2)}</span></div>
          <div className="flex justify-between text-2xl font-black text-slate-800 pt-2 border-t border-slate-200 mt-2"><span>Total</span><span>${total.toFixed(2)}</span></div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-6">

<button 
  onClick={abrirModalEfectivo}
  disabled={carrito.length === 0}
  className={`flex items-center justify-center gap-2 py-3 rounded-lg font-bold transition-colors ${
    carrito.length === 0 
      ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
      : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
  }`}
>
  <Banknote size={20} /> Efectivo
</button>

          <button className="flex items-center justify-center gap-2 bg-blue-100 text-blue-700 py-3 rounded-lg font-bold hover:bg-blue-200"><CreditCard size={20} /> Tarjeta</button>
        </div>
        <button disabled={carrito.length === 0} className={`w-full mt-3 py-4 rounded-lg font-black text-lg transition-all shadow-md ${carrito.length === 0 ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg'}`}>CONFIRMAR PAGO</button>
      </div>
    </div>
  );
}