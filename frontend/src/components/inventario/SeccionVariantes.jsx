/**
 * Tabla de variantes de tallas y colores con controles de edición inline.
 * Muestra el stock desglosado y alerta si no cuadra con el total del lote.
 * @param {Object} props
 * @param {Object[]} props.variantes - Lista de variantes del formulario.
 * @param {number} props.stockTotal - Stock total del lote para comparar con el desglose.
 * @param {boolean} props.stockCuadra - Si el total desglosado coincide con el stock del lote.
 * @param {number} props.totalDesglosado - Suma de unidades de todas las variantes.
 * @param {function} props.onAgregar - Callback para añadir una variante vacía.
 * @param {function} props.onActualizar - Callback (id, campo, valor) para editar una variante.
 * @param {function} props.onEliminar - Callback (id) para eliminar una variante.
 */
import { Plus, Trash2, AlertCircle } from 'lucide-react';

export const SeccionVariantes = ({ variantes, stockTotal, stockCuadra, totalDesglosado, onAgregar, onActualizar, onEliminar, onActualizarStock }) => (
  <div className="mb-8">
    <div className="flex justify-between items-center mb-4">
      <div>
        <h3 className="text-sm font-bold text-slate-800">Desglose de Tallas y Colores</h3>
        <p className="text-xs text-slate-500 flex items-center gap-2">
          Stock Total del Lote: 
          <input 
            type="number" 
            value={stockTotal} 
            onChange={(e) => onActualizarStock(parseInt(e.target.value) || 0)}
            className="w-20 bg-white border border-slate-200 rounded px-2 py-1 text-sm font-bold text-slate-800 outline-none focus:border-blue-500 text-center"
          /> 
          unidades
        </p>
      </div>
      <button onClick={onAgregar} className="flex items-center gap-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg transition-colors">
        <Plus size={14} /> Añadir Variante
      </button>
    </div>

    {variantes.length > 0 ? (
      <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
        {/* Encabezado de la tabla */}
        <div className="grid grid-cols-12 gap-2 p-3 bg-slate-100/50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
          <div className="col-span-4">Talla</div>
          <div className="col-span-4">Color</div>
          <div className="col-span-3 text-center">Unidades</div>
          <div className="col-span-1"></div>
        </div>

        {/* Filas editables */}
        <div className="divide-y divide-slate-100">
          {variantes.map((v) => (
            <div key={v.id} className="grid grid-cols-12 gap-2 p-3 items-center">
              <div className="col-span-4">
                <input type="text" value={v.talla} onChange={(e) => onActualizar(v.id, 'talla', e.target.value)} placeholder="Ej: Chica" className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 text-sm outline-none focus:border-blue-500" />
              </div>
              <div className="col-span-4">
                <input type="text" value={v.color} onChange={(e) => onActualizar(v.id, 'color', e.target.value)} placeholder="Ej: Azul" className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 text-sm outline-none focus:border-blue-500" />
              </div>
              <div className="col-span-3">
                <input type="number" value={v.stock} onChange={(e) => onActualizar(v.id, 'stock', parseInt(e.target.value) || 0)} className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 text-sm text-center font-bold outline-none focus:border-blue-500" />
              </div>
              <div className="col-span-1 flex justify-center">
                <button onClick={() => onEliminar(v.id)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer de totales */}
        <div className={`p-3 flex items-center justify-between text-sm font-semibold border-t ${stockCuadra ? 'bg-green-50 text-green-700 border-green-100' : 'bg-yellow-50 text-yellow-700 border-yellow-100'}`}>
          <div className="flex items-center gap-2">
            {!stockCuadra && <AlertCircle size={16} />}
            Total Desglosado: {totalDesglosado} / {stockTotal}
          </div>
        </div>
      </div>
    ) : (
      <div className="text-center p-6 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-slate-500 text-sm">
        No hay variantes registradas. Da clic en "Añadir Variante" si este lote es un paquete surtido.
      </div>
    )}
  </div>
);
