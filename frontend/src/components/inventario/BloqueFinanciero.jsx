/**
 * Bloque financiero: muestra el precio de compra (bloqueado si viene de XML)
 * y el precio de venta editable.
 * @param {Object} props
 * @param {Object} props.formulario - Estado local del formulario.
 * @param {function} props.onCambiarCampo - Callback (campo, valor) para actualizar precios.
 */
import { Lock } from 'lucide-react';

export const BloqueFinanciero = ({ formulario, onCambiarCampo }) => (
  <div className="grid grid-cols-2 gap-4 bg-blue-50 p-6 rounded-xl border border-blue-100">
    {/* Precio de compra */}
    <div>
      <span className="text-xs text-blue-600 block mb-1 font-bold">
        {formulario.folio ? 'COSTO NETO (XML)' : 'COSTO DE COMPRA'}
      </span>
      <div className="flex items-center gap-2">
        {formulario.folio ? (
          <>
            <span className="text-xl font-bold text-slate-800">${formulario.precio_compra.toFixed(2)}</span>
            <Lock size={14} className="text-slate-400" />
          </>
        ) : (
          <div className="flex items-center text-xl font-bold text-slate-800 bg-white px-3 py-1 rounded border border-slate-300 shadow-sm focus-within:ring-2 ring-blue-400">
            $ <input
              type="number"
              value={formulario.precio_compra === 0 ? '' : formulario.precio_compra}
              onChange={(e) => onCambiarCampo('precio_compra', parseFloat(e.target.value) || 0)}
              className="w-full bg-transparent outline-none ml-1 text-slate-800"
            />
          </div>
        )}
      </div>
    </div>

    {/* Precio de venta */}
    <div>
      <span className="text-xs text-blue-600 block mb-1 font-bold">PRECIO VENTA ÚNICO</span>
      <div className="flex items-center text-2xl font-bold text-green-600 bg-white px-3 py-1 rounded border border-blue-200 shadow-sm focus-within:ring-2 ring-green-400">
        $ <input
          type="number"
          value={formulario.precio_venta === 0 ? '' : formulario.precio_venta}
          onChange={(e) => onCambiarCampo('precio_venta', parseFloat(e.target.value) || 0)}
          placeholder="0.00"
          className="w-full bg-transparent outline-none ml-1 text-green-700 font-bold"
        />
      </div>
    </div>
  </div>
);
