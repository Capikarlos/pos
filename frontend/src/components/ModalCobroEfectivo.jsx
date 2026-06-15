import { useState } from 'react';
import { X, Banknote, CheckCircle2 } from 'lucide-react';

export default function ModalCobroEfectivo({ total, cerrar, procesarVenta }) {
  const [montoRecibido, setMontoRecibido] = useState("");

  // Matemáticas de la caja
  const recibido = parseFloat(montoRecibido) || 0;
  const cambio = recibido - total;
  const esValido = recibido >= total;

  // Lógica para botones rápidos: Solo mostramos billetes mayores al total
  const billetes = [100, 200, 500, 1000];
  const billetesUtiles = billetes.filter(b => b > total);

  const manejarCobro = () => {
    if (esValido) {
      procesarVenta(recibido, cambio);
    }
  };

  return (
    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Cabecera */}
        <div className="bg-emerald-600 p-6 text-white relative">
          <button 
            onClick={cerrar}
            className="absolute top-4 right-4 bg-emerald-500/50 p-2 rounded-full hover:bg-emerald-700 transition-colors"
          >
            <X size={20} />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <Banknote size={28} className="opacity-80" />
            <h2 className="text-xl font-black tracking-wide">PAGO EN EFECTIVO</h2>
          </div>
          <p className="text-emerald-100 text-sm">Ingresa con cuánto paga el cliente</p>
        </div>

        <div className="p-6">
          {/* Total a pagar */}
          <div className="text-center mb-6">
            <p className="text-slate-400 font-medium text-sm">Total a Cobrar</p>
            <p className="text-5xl font-black text-slate-800">${total.toFixed(2)}</p>
          </div>

          {/* Input para teclear el monto */}
          <div className="mb-4">
            <div className="relative">
              <span className="absolute left-4 top-4 text-slate-400 text-xl font-bold">$</span>
              <input 
                type="number" 
                autoFocus
                value={montoRecibido}
                onChange={(e) => setMontoRecibido(e.target.value)}
                placeholder="0.00"
                className="w-full bg-slate-50 border-2 border-slate-200 text-slate-800 rounded-xl pl-10 pr-4 py-4 text-2xl font-bold focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Botones Rápidos (Billetes) */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            <button 
              onClick={() => setMontoRecibido(total.toString())}
              className="bg-slate-100 text-slate-700 font-bold py-2 rounded-lg hover:bg-slate-200 border border-slate-200 text-sm"
            >
              Exacto
            </button>
            {billetesUtiles.map(billete => (
              <button 
                key={billete}
                onClick={() => setMontoRecibido(billete.toString())}
                className="bg-emerald-50 text-emerald-700 font-bold py-2 rounded-lg hover:bg-emerald-100 border border-emerald-200 text-sm"
              >
                ${billete}
              </button>
            ))}
          </div>

          {/* Calculadora de Cambio */}
          <div className={`p-4 rounded-xl border ${esValido ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex justify-between items-center">
              <span className={`font-bold ${esValido ? 'text-emerald-700' : 'text-red-600'}`}>
                {esValido ? 'Cambio a entregar:' : 'Falta dinero:'}
              </span>
              <span className={`text-2xl font-black ${esValido ? 'text-emerald-700' : 'text-red-600'}`}>
                ${Math.abs(cambio).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Botón de Confirmación */}
          <button 
            onClick={manejarCobro}
            disabled={!esValido}
            className={`w-full mt-6 py-4 rounded-xl font-black text-lg transition-all flex items-center justify-center gap-2 ${
              esValido 
                ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 size={24} /> 
            FINALIZAR VENTA
          </button>

        </div>
      </div>
    </div>
  );
}