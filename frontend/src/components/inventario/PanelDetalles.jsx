import { useState, useRef } from 'react';
import { InputSugerencias } from '../ui/InputSugerencias';
import { X, Lock, Image as ImageIcon, Plus, Trash2, AlertCircle, Camera, Save } from 'lucide-react';

export const PanelDetalles = ({ producto, catalogo, onClose, onUpdate, onDelete }) => {
    const [cargando, setCargando] = useState(false);
    const fileInputRef = useRef(null);
    // Inicializamos el estado directamente con la información del producto
    const [formulario, setFormulario] = useState(() => 
        producto ? { ...producto, variantes: producto.variantes || [] } : null
    );
    //Creamos un estado auxiliar para saber si el usuario cambió de fila
    const [productoAnterior, setProductoAnterior] = useState(producto);
    //Si el producto actual es distinto al que teníamos guardado, reseteamos el formulario
    if (producto !== productoAnterior) {
        setProductoAnterior(producto);
        setFormulario(producto ? { ...producto, variantes: producto.variantes || [] } : null);
    }

    if (!formulario) return null;
    // Modificaciones locales ultra-rápidas (Sin tocar la base de datos aún)
    const cambiarCampoLocal = (campo, valor) => {
        setFormulario(prev => ({ ...prev, [campo]: valor }));
    };

    const autoRellenarDatos = (sugerencia) => {
        setFormulario(prev => ({
            ...prev,
            nombre: sugerencia.nombre,
            sku: sugerencia.sku || '',
            codigo_barras: sugerencia.codigo_barras || '',
            precio_compra: sugerencia.precio_compra || 0,
            precio_venta: sugerencia.precio_venta || 0,
            descripcion: sugerencia.descripcion || ''
        }));
    };

    // Lógica de Variantes Local
    const agregarVariante = () => {
        setFormulario(prev => ({
            ...prev,
            variantes: [...prev.variantes, { id: Date.now(), talla: '', color: '', stock: 0 }]
        }));
    };

    const actualizarVarianteLocal = (id, campo, valor) => {
        setFormulario(prev => ({
            ...prev,
            variantes: prev.variantes.map(v => v.id === id ? { ...v, [campo]: valor } : v)
        }));
    };

    const eliminarVarianteLocal = (id) => {
        setFormulario(prev => ({
            ...prev,
            variantes: prev.variantes.filter(v => v.id !== id)
        }));
    };

    const handleSimularCargaImagen = (e) => {
        const file = e.target.files[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            cambiarCampoLocal('imagen', imageUrl);
        }
    };

    const totalDesglosado = formulario.variantes.reduce((acc, curr) => acc + (parseInt(curr.stock) || 0), 0);
    const stockCuadra = formulario.variantes.length === 0 || totalDesglosado === formulario.stock;

    // 🎯 LA FUNCIÓN DEFINITIVA: Guarda todo el bloque de golpe en el Backend
    const manejarGuardarTodo = async () => {
        if (!stockCuadra) {
            alert("No puedes guardar: El stock desglosado no coincide con el total del lote.");
            return;
        }

        setCargando(true);
        try {
            //actualización a FastAPI
            const respuesta = await fetch('http://localhost:8000/api/inventario/actualizar_completo', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_inventario: formulario.id,
                    nombre: formulario.nombre,
                    codigo_barras: formulario.codigo_barras,
                    sku: formulario.sku,
                    ubicacion: formulario.ubicacion,
                    condicion: formulario.condicion,
                    descripcion: formulario.descripcion,
                    precio_compra: formulario.precio_compra,
                    precio_venta: formulario.precio_venta,
                    variantes: formulario.variantes
                })
            });

            const json = await respuesta.json();
            if (json.status === "success") {
                // 2. Si el backend dice OK, actualizamos la tabla principal de React
                onUpdate(formulario.id, 'nombre', formulario.nombre);
                onUpdate(formulario.id, 'codigo_barras', formulario.codigo_barras);
                onUpdate(formulario.id, 'sku', formulario.sku);
                onUpdate(formulario.id, 'ubicacion', formulario.ubicacion);
                onUpdate(formulario.id, 'condicion', formulario.condicion);
                onUpdate(formulario.id, 'descripcion', formulario.descripcion);
                onUpdate(formulario.id, 'precio_compra', formulario.precio_compra);
                onUpdate(formulario.id, 'precio_venta', formulario.precio_venta);
                onUpdate(formulario.id, 'variantes', formulario.variantes);

                alert("📦 ¡Artículo guardado con éxito en la Base de Datos!");
                onClose(); // Cerramos el panel
            } else {
                alert("Error al guardar en el servidor");
            }
        } catch (error) {
            console.error("Error de red:", error);
            alert("No se pudo conectar con el servidor de Python");
        } finally {
            setCargando(false);
        }
    };

    return (
        <>
            <div className="fixed inset-0 bg-slate-900/40 z-40 transition-opacity" onClick={onClose}></div>

            <div className="fixed top-0 right-0 h-full w-full max-w-175 bg-white z-50 shadow-2xl overflow-y-auto border-l border-slate-200">

                {/* Cabecera Sticky */}
                <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 p-6 flex justify-between items-center z-10">
                    <div className="text-sm font-semibold text-slate-400 tracking-wider uppercase">Ficha Técnica del Artículo</div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-8 pb-32"> {/* Espacio abajo para que los botones no tapen el contenido */}
                    {/* BLOQUE 1: IDENTIDAD VISUAL Y NOMBRE */}
                    <div className="flex gap-6 mb-8 border-b border-slate-100 pb-8">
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
                            <input type="file" ref={fileInputRef} onChange={handleSimularCargaImagen} accept="image/*" className="hidden" />
                        </div>

                        <div className="flex-1">
                            {formulario.folio ? (
                                <h2 className="text-2xl font-bold text-slate-800 leading-tight">{formulario.nombre}</h2>
                            ) : (
                                <InputSugerencias
                                    valor={formulario.nombre}
                                    onChange={(v) => cambiarCampoLocal('nombre', v)}
                                    onSelect={autoRellenarDatos}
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

                    {/* BLOQUE 2: ATRIBUTOS EDITABLES */}
                    <div className="grid grid-cols-2 gap-6 mb-8">
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <span className="text-xs text-slate-400 font-bold block mb-1">CÓDIGO DE BARRAS</span>
                            <InputSugerencias
                                valor={formulario.codigo_barras || ''}
                                onChange={(v) => cambiarCampoLocal('codigo_barras', v)}
                                onSelect={autoRellenarDatos}
                                catalogo={catalogo}
                                tipoBusqueda="codigo_barras"
                                placeholder="Añadir código..."
                            />
                        </div>

                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <span className="text-xs text-slate-400 font-bold block mb-1">SKU OFICIAL</span>
                            {formulario.folio ? (
                                <span className="font-mono text-slate-700 font-medium">{formulario.sku || 'N/A'}</span>
                            ) : (
                                <InputSugerencias
                                    valor={formulario.sku || ''}
                                    onChange={(v) => cambiarCampoLocal('sku', v)}
                                    onSelect={autoRellenarDatos}
                                    catalogo={catalogo}
                                    tipoBusqueda="sku"
                                    placeholder="Añadir SKU..."
                                />
                            )}
                        </div>

                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <span className="text-xs text-slate-400 font-bold block mb-1">UBICACIÓN (TIENDA)</span>
                            <select
                                value={formulario.ubicacion || ''} onChange={(e) => cambiarCampoLocal('ubicacion', e.target.value)}
                                className="w-full bg-transparent outline-none text-slate-700 font-medium cursor-pointer"
                            >
                                <option value="">Sin Ubicación</option>
                                <option value="Tuxtepec">Tuxtepec</option>
                                <option value="Uxpanapa">Uxpanapa</option>
                                {/* Mapeo dinámico por si jalas ubicaciones de la BD luego */}
                                {formulario.ubicacion && formulario.ubicacion !== "Tuxtepec" && formulario.ubicacion !== "Uxpanapa" && (
                                    <option value={formulario.ubicacion}>{formulario.ubicacion}</option>
                                )}
                            </select>
                        </div>

                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <span className="text-xs text-slate-400 font-bold block mb-1">CONDICIÓN</span>
                            <select
                                value={formulario.condicion || 'Sin Condición'} onChange={(e) => cambiarCampoLocal('condicion', e.target.value)}
                                className="w-full bg-transparent outline-none text-slate-700 font-medium cursor-pointer"
                            >
                                <option value="Nuevo">Nuevo</option>
                                <option value="Saldo">Saldo</option>
                                <option value="Incompleto">Incompleto</option>
                                <option value="Sin Condición">Sin Condición</option>
                            </select>
                        </div>
                    </div>

                    {/* DESCRIPCIÓN */}
                    <div className="mb-8">
                        <span className="text-xs text-slate-400 font-bold block mb-2">DESCRIPCIÓN Y NOTAS INTERNAS</span>
                        <textarea
                            value={formulario.descripcion || ''} onChange={(e) => cambiarCampoLocal('descripcion', e.target.value)}
                            placeholder="Añade detalles, estado del empaque, o notas operativas aquí..."
                            className="w-full h-24 p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:bg-white resize-none text-slate-700 transition-colors"
                        />
                    </div>

                    {/* DESGLOSE DE VARIANTES */}
                    <div className="mb-8">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h3 className="text-sm font-bold text-slate-800">Desglose de Tallas y Colores</h3>
                                <p className="text-xs text-slate-500">Stock Total del Lote: <strong className="text-slate-800">{formulario.stock} unidades</strong></p>
                            </div>
                            <button onClick={agregarVariante} className="flex items-center gap-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg transition-colors">
                                <Plus size={14} /> Añadir Variante
                            </button>
                        </div>

                        {formulario.variantes.length > 0 ? (
                            <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                                <div className="grid grid-cols-12 gap-2 p-3 bg-slate-100/50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                                    <div className="col-span-4">Talla</div>
                                    <div className="col-span-4">Color</div>
                                    <div className="col-span-3 text-center">Unidades</div>
                                    <div className="col-span-1"></div>
                                </div>

                                <div className="divide-y divide-slate-100">
                                    {formulario.variantes.map((v) => (
                                        <div key={v.id} className="grid grid-cols-12 gap-2 p-3 items-center">
                                            <div className="col-span-4">
                                                <input type="text" value={v.talla} onChange={(e) => actualizarVarianteLocal(v.id, 'talla', e.target.value)} placeholder="Ej: Chica" className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 text-sm outline-none focus:border-blue-500" />
                                            </div>
                                            <div className="col-span-4">
                                                <input type="text" value={v.color} onChange={(e) => actualizarVarianteLocal(v.id, 'color', e.target.value)} placeholder="Ej: Azul" className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 text-sm outline-none focus:border-blue-500" />
                                            </div>
                                            <div className="col-span-3">
                                                <input type="number" value={v.stock} onChange={(e) => actualizarVarianteLocal(v.id, 'stock', parseInt(e.target.value) || 0)} className="w-full bg-white border border-slate-200 rounded px-2 py-1.5 text-sm text-center font-bold outline-none focus:border-blue-500" />
                                            </div>
                                            <div className="col-span-1 flex justify-center">
                                                <button onClick={() => eliminarVarianteLocal(v.id)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className={`p-3 flex items-center justify-between text-sm font-semibold border-t ${stockCuadra ? 'bg-green-50 text-green-700 border-green-100' : 'bg-yellow-50 text-yellow-700 border-yellow-100'}`}>
                                    <div className="flex items-center gap-2">
                                        {!stockCuadra && <AlertCircle size={16} />}
                                        Total Desglosado: {totalDesglosado} / {formulario.stock}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center p-6 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-slate-500 text-sm">
                                No hay variantes registradas. Da clic en "Añadir Variante" si este lote es un paquete surtido.
                            </div>
                        )}
                    </div>

                    {/* BLOQUE 5: FINANCIERO */}
                    <div className="grid grid-cols-2 gap-4 bg-blue-50 p-6 rounded-xl border border-blue-100">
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
                                            type="number" value={formulario.precio_compra === 0 ? '' : formulario.precio_compra}
                                            onChange={(e) => cambiarCampoLocal('precio_compra', parseFloat(e.target.value) || 0)}
                                            className="w-full bg-transparent outline-none ml-1 text-slate-800"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <span className="text-xs text-blue-600 block mb-1 font-bold">PRECIO VENTA ÚNICO</span>
                            <div className="flex items-center text-2xl font-bold text-green-600 bg-white px-3 py-1 rounded border border-blue-200 shadow-sm focus-within:ring-2 ring-green-400">
                                $ <input
                                    type="number" value={formulario.precio_venta === 0 ? '' : formulario.precio_venta}
                                    onChange={(e) => cambiarCampoLocal('precio_venta', parseFloat(e.target.value) || 0)}
                                    placeholder="0.00"
                                    className="w-full bg-transparent outline-none ml-1 text-green-700 font-bold"
                                />
                            </div>
                        </div>
                    </div>

                    {/* BOTÓN de eliminar*/}
                    <div className="mt-8 pt-6 border-t border-red-100 flex justify-end">
                        <button
                            onClick={() => onDelete(formulario.id)}
                            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg font-bold transition-colors"
                        >
                            <Trash2 size={18} /> Eliminar Lote del Sistema
                        </button>
                    </div>

                </div>

                {/* Boton de guardar*/}
                <div className="">
                    <button
                        onClick={onClose}
                        className="px-5 py-2 bg-white border border-slate-300 text-slate-700 font-bold rounded-lg hover:bg-slate-100 transition-colors text-sm"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={manejarGuardarTodo}
                        disabled={cargando || !stockCuadra}
                        className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold text-white text-sm shadow-sm transition-all ${stockCuadra && !cargando
                                ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                                : 'bg-slate-300 cursor-not-allowed'
                            }`}
                    >
                        <Save size={16} />
                        {cargando ? 'Guardando' : 'Guardar Cambios'}
                    </button>
                </div>
            </div>
        </>
    );
};