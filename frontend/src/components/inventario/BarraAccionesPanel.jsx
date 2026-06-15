/**
 * Barra de acciones del panel lateral: botones de guardar, cancelar y eliminar.
 * Se muestra como footer sticky dentro del panel.
 * @param {Object} props
 * @param {boolean} props.cargando - Si se está procesando el guardado.
 * @param {boolean} props.stockCuadra - Si el desglose de variantes coincide con el stock total.
 * @param {function} props.onGuardar - Callback para guardar todos los cambios.
 * @param {function} props.onCancelar - Callback para cerrar el panel sin guardar.
 * @param {function} props.onEliminar - Callback para eliminar el lote del sistema.
 */
import { Save } from 'lucide-react';

export const BarraAccionesPanel = ({ cargando, stockCuadra, onGuardar, onCancelar }) => (
  <>
    {/* Barra sticky de guardar/cancelar */}
    <div className="sticky bottom-0 bg-white/80 backdrop-blur-md border-t border-slate-100 p-4 flex justify-end gap-3 z-10">
      <button
        onClick={onCancelar}
        className="px-5 py-2 bg-white border border-slate-300 text-slate-700 font-bold rounded-lg hover:bg-slate-100 transition-colors text-sm"
      >
        Cancelar
      </button>
      <button
        onClick={onGuardar}
        disabled={cargando || !stockCuadra}
        className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold text-white text-sm shadow-sm transition-all ${
          stockCuadra && !cargando
            ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
            : 'bg-slate-300 cursor-not-allowed'
        }`}
      >
        <Save size={16} />
        {cargando ? 'Guardando' : 'Guardar Cambios'}
      </button>
    </div>
  </>
);
