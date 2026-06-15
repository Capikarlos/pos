/**
 * Cabecera del panel lateral: imagen del producto, nombre y folio.
 * Permite cargar una foto y, si es ingreso manual, buscar en el catálogo.
 * @param {Object} props
 * @param {Object} props.formulario - Estado local del formulario.
 * @param {React.RefObject} props.fileInputRef - Ref del input de archivo oculto.
 * @param {function} props.onCambiarImagen - Callback al seleccionar imagen.
 * @param {function} props.onCambiarNombre - Callback al editar el nombre.
 * @param {function} props.onAutoRellenar - Callback al seleccionar una sugerencia del catálogo.
 * @param {Object[]} props.catalogo - Lista completa de productos para las sugerencias.
 */
import { Lock, Image as ImageIcon, Camera } from 'lucide-react';
import { InputSugerencias } from '../ui/InputSugerencias';

export const CabeceraPanel = ({ formulario, fileInputRef, onCambiarImagen, onCambiarNombre, onAutoRellenar, catalogo }) => (
  <div className="flex gap-6 mb-8 border-b border-slate-100 pb-8">
    {/* Zona de imagen */}
    <div
      onClick={() => fileInputRef.current.click()}
      className="relative w-32 h-32 bg-slate-100 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-300 shrink-0 text-slate-400 hover:border-blue-500 hover:bg-blue-50 cursor-pointer overflow-hidden group transition-all"
    >
      {formulario.imagen ? (
        <img src={formulario.imagen} alt={formulario.nombre} className="w-full h-full object-cover" />
      ) : (
        <ImageIcon size={40} className="group-hover:scale-110 transition-transform" />
      )}
      <div className="absolute inset-0 bg-slate-900/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <Camera size={24} className="text-white mb-1" />
        <span className="text-white text-xs font-semibold">Cambiar Foto</span>
      </div>
      <input type="file" ref={fileInputRef} onChange={onCambiarImagen} accept="image/*" className="hidden" />
    </div>

    {/* Nombre y Folio */}
    <div className="flex-1">
      {formulario.folio ? (
        <h2 className="text-2xl font-bold text-slate-800 leading-tight">{formulario.nombre}</h2>
      ) : (
        <InputSugerencias
          valor={formulario.nombre}
          onChange={onCambiarNombre}
          onSelect={onAutoRellenar}
          catalogo={catalogo}
          tipoBusqueda="nombre"
          placeholder="Escribe para buscar o crea uno nuevo..."
        />
      )}

      <div className="flex items-center gap-4 mt-3">
        <div className="text-sm text-slate-500 flex items-center gap-1">
          {formulario.folio ? <Lock size={14} className="text-slate-400" /> : null}
          Folio: <span className="font-mono text-slate-700">{formulario.folio || 'Ingreso Manual'}</span>
        </div>
      </div>
    </div>
  </div>
);
