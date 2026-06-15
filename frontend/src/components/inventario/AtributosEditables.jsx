/**
 * Sección de atributos editables del producto: código de barras, SKU,
 * ubicación, condición y descripción.
 * @param {Object} props
 * @param {Object} props.formulario - Estado local del formulario.
 * @param {function} props.onCambiarCampo - Callback (campo, valor) para actualizar el formulario.
 * @param {function} props.onAutoRellenar - Callback al seleccionar una sugerencia del catálogo.
 * @param {Object[]} props.catalogo - Lista completa de productos para las sugerencias.
 */
import { InputSugerencias } from '../ui/InputSugerencias';
import { SelectorUbicacion } from '../ui/SelectorUbicacion';
import { SelectorCondicion } from '../ui/SelectorCondicion';

export const AtributosEditables = ({ formulario, onCambiarCampo, onAutoRellenar, catalogo }) => (
  <>
    <div className="grid grid-cols-2 gap-6 mb-8">
      {/* Código de Barras */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
        <span className="text-xs text-slate-400 font-bold block mb-1">CÓDIGO DE BARRAS</span>
        <InputSugerencias
          valor={formulario.codigo_barras || ''}
          onChange={(v) => onCambiarCampo('codigo_barras', v)}
          onSelect={onAutoRellenar}
          catalogo={catalogo}
          tipoBusqueda="codigo_barras"
          placeholder="Añadir código..."
        />
      </div>

      {/* SKU */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
        <span className="text-xs text-slate-400 font-bold block mb-1">SKU OFICIAL</span>
        {formulario.folio ? (
          <span className="font-mono text-slate-700 font-medium">{formulario.sku || 'N/A'}</span>
        ) : (
          <InputSugerencias
            valor={formulario.sku || ''}
            onChange={(v) => onCambiarCampo('sku', v)}
            onSelect={onAutoRellenar}
            catalogo={catalogo}
            tipoBusqueda="sku"
            placeholder="Añadir SKU..."
          />
        )}
      </div>

      {/* Ubicación */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
        <span className="text-xs text-slate-400 font-bold block mb-1">UBICACIÓN (TIENDA)</span>
        <SelectorUbicacion
          valor={formulario.ubicacion}
          onChange={(v) => onCambiarCampo('ubicacion', v)}
          className="w-full text-slate-700 font-medium"
        />
      </div>

      {/* Condición */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
        <span className="text-xs text-slate-400 font-bold block mb-1">CONDICIÓN</span>
        <SelectorCondicion
          valor={formulario.condicion}
          onChange={(v) => onCambiarCampo('condicion', v)}
          className="w-full text-slate-700 font-medium"
        />
      </div>
    </div>

    {/* Descripción */}
    <div className="mb-8">
      <span className="text-xs text-slate-400 font-bold block mb-2">DESCRIPCIÓN Y NOTAS INTERNAS</span>
      <textarea
        value={formulario.descripcion || ''}
        onChange={(e) => onCambiarCampo('descripcion', e.target.value)}
        placeholder="Añade detalles, estado del empaque, o notas operativas aquí..."
        className="w-full h-24 p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:bg-white resize-none text-slate-700 transition-colors"
      />
    </div>
  </>
);
