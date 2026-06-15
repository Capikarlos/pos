/**
 * Panel lateral de detalle del producto (estilo Notion).
 * Orquesta los sub-componentes de cabecera, atributos, variantes,
 * precios y acciones. Mantiene el estado local del formulario y
 * la lógica de guardado masivo hacia el backend.
 * @param {Object} props
 * @param {Object} props.producto - Producto seleccionado de la tabla.
 * @param {Object[]} props.catalogo - Lista completa para autocompletado.
 * @param {function} props.onClose - Cierra el panel.
 * @param {function} props.onUpdate - Actualiza un campo en la tabla padre.
 * @param {function} props.onDelete - Elimina el lote del sistema.
 */
import { useState, useRef } from 'react';
import { X, Trash2 } from 'lucide-react';
import { guardarInventarioCompleto } from '../../api/inventario';
import { CabeceraPanel } from './CabeceraPanel';
import { AtributosEditables } from './AtributosEditables';
import { SeccionVariantes } from './SeccionVariantes';
import { BloqueFinanciero } from './BloqueFinanciero';
import { BarraAccionesPanel } from './BarraAccionesPanel';

export const PanelDetalles = ({ producto, catalogo, onClose, onUpdate, onDelete }) => {
    const [cargando, setCargando] = useState(false);
    const fileInputRef = useRef(null);

    // Inicializamos el estado directamente con la información del producto
    const [formulario, setFormulario] = useState(() =>
        producto ? { ...producto, variantes: producto.variantes || [] } : null
    );

    // Estado auxiliar para detectar cambio de fila sin useEffect
    const [productoAnterior, setProductoAnterior] = useState(producto);
    if (producto !== productoAnterior) {
        setProductoAnterior(producto);
        setFormulario(producto ? { ...producto, variantes: producto.variantes || [] } : null);
    }

    if (!formulario) return null;

    // --- Modificaciones locales (sin tocar la BD aún) ---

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

    // --- Lógica de variantes ---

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
            cambiarCampoLocal('imagen', URL.createObjectURL(file));
        }
    };

    // --- Validación de stock ---

    const totalDesglosado = formulario.variantes.reduce((acc, curr) => acc + (parseInt(curr.stock) || 0), 0);
    const stockCuadra = formulario.variantes.length === 0 || totalDesglosado === formulario.stock;

    // --- Guardado masivo hacia el backend ---

    const manejarGuardarTodo = async () => {
        if (!stockCuadra) {
            alert("No puedes guardar: El stock desglosado no coincide con el total del lote.");
            return;
        }

        setCargando(true);
        try {
            const json = await guardarInventarioCompleto({
                id_inventario: formulario.id,
                nombre: formulario.nombre,
                codigo_barras: formulario.codigo_barras,
                sku: formulario.sku,
                ubicacion: formulario.ubicacion,
                condicion: formulario.condicion,
                descripcion: formulario.descripcion,
                precio_compra: formulario.precio_compra,
                precio_venta: formulario.precio_venta,
                stock: formulario.stock,
                variantes: formulario.variantes
            });

            if (json.status === "success") {
                // Sincronizamos la tabla principal de React
                const camposASincronizar = ['nombre', 'codigo_barras', 'sku', 'ubicacion', 'condicion', 'descripcion', 'precio_compra', 'precio_venta', 'stock', 'variantes'];
                camposASincronizar.forEach(campo => onUpdate(formulario.id, campo, formulario[campo]));

                alert("📦 ¡Artículo guardado con éxito en la Base de Datos!");
                onClose();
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

    // --- Render ---

    return (
        <>
            <div className="fixed inset-0 bg-slate-900/40 z-40 transition-opacity" onClick={onClose}></div>

            <div className="fixed top-0 right-0 h-full w-full max-w-175 bg-white z-50 shadow-2xl overflow-y-auto border-l border-slate-200 flex flex-col">

                {/* Cabecera Sticky */}
                <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 p-6 flex justify-between items-center z-10">
                    <div className="text-sm font-semibold text-slate-400 tracking-wider uppercase">Ficha Técnica del Artículo</div>
                    <div className="flex gap-2">
                        <button onClick={() => onDelete(formulario.id)} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-full transition-colors" title="Eliminar Lote">
                            <Trash2 size={20} />
                        </button>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                <div className="p-8 pb-32 flex-1">
                    <CabeceraPanel
                        formulario={formulario}
                        fileInputRef={fileInputRef}
                        onCambiarImagen={handleSimularCargaImagen}
                        onCambiarNombre={(v) => cambiarCampoLocal('nombre', v)}
                        onAutoRellenar={autoRellenarDatos}
                        catalogo={catalogo}
                    />

                    <AtributosEditables
                        formulario={formulario}
                        onCambiarCampo={cambiarCampoLocal}
                        onAutoRellenar={autoRellenarDatos}
                        catalogo={catalogo}
                    />

                    <SeccionVariantes
                        variantes={formulario.variantes}
                        stockTotal={formulario.stock}
                        stockCuadra={stockCuadra}
                        totalDesglosado={totalDesglosado}
                        onAgregar={agregarVariante}
                        onActualizar={actualizarVarianteLocal}
                        onEliminar={eliminarVarianteLocal}
                        onActualizarStock={(v) => cambiarCampoLocal('stock', v)}
                    />

                    <BloqueFinanciero
                        formulario={formulario}
                        onCambiarCampo={cambiarCampoLocal}
                    />

                    {/* El botón eliminar se renderiza como parte del contenido scrolleable */}
                    <BarraAccionesPanel
                        cargando={cargando}
                        stockCuadra={stockCuadra}
                        onGuardar={manejarGuardarTodo}
                        onCancelar={onClose}
                    />
                </div>
            </div>
        </>
    );
};