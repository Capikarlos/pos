/**
 * Tabla principal del inventario con celdas editables inline.
 * Muestra columnas dinámicas según la configuración del usuario.
 * @param {Object} props
 * @param {Object[]} props.productos - Lista de productos filtrados a renderizar.
 * @param {Object} props.cols - Mapa de columnas visibles (ej: { folio: true, oficial: true, ... }).
 * @param {function} props.onUpdate - Callback (id, campo, valor) para autoguardar cambios.
 * @param {function} props.onRowClick - Callback al hacer clic en una fila (abre PanelDetalles).
 */
import { Lock } from 'lucide-react';
import { CeldaEditable } from '../ui/CeldaEditable';
import { SelectorUbicacion } from '../ui/SelectorUbicacion';
import { SelectorCondicion } from '../ui/SelectorCondicion';

export const TablaInventario = ({ productos, cols, onUpdate, onRowClick }) => {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm">
                    <tr>
                        {cols.folio && <th className="p-4 font-semibold">Folio</th>}
                        {cols.oficial && <th className="p-4 font-semibold">Producto (Oficial)</th>}
                        {cols.barras && <th className="p-4 font-semibold">Cód. Barras</th>}
                        {cols.sku && <th className="p-4 font-semibold">SKU</th>}
                        {cols.cantidades && <th className="p-4 font-semibold text-center">Inicial / Stock</th>}
                        {cols.tasa && <th className="p-4 font-semibold text-center">Tasa (IVA)</th>}
                        {cols.descuento && <th className="p-4 font-semibold text-right">Desc. Compra</th>}
                        {cols.costo && <th className="p-4 font-semibold text-right">Precio Compra</th>}
                        {cols.venta && <th className="p-4 font-semibold text-right">Precio Venta</th>}
                        {cols.ubicacion && <th className="p-4 font-semibold">Ubicación</th>}
                        {cols.condicion && <th className="p-4 font-semibold">Condición</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                    {productos.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => onRowClick(p)}>

                            {cols.folio && (
                                <td className="p-4 text-slate-500">
                                    {p.folio ? (
                                        <div className="flex items-center gap-1">
                                            <Lock size={12} /> <span className="font-mono text-xs">{p.folio}</span>
                                        </div>
                                    ) : (
                                        <span className="text-slate-400 italic">Ingreso Manual</span>)}
                                    <div className="text-xs">{p.fecha_folio || '---'}</div>
                                </td>
                            )}

                            {cols.oficial && (
                                <td className="p-4 font-medium text-slate-800 hover:text-blue-600 transition-colors">
                                    {p.folio ? (
                                        <div className="truncate max-w-50 xl:max-w-75" title={p.nombre}>
                                            {p.nombre}
                                        </div>
                                    ) : (
                                        <CeldaEditable valor={p.nombre} onChange={(v) => onUpdate(p.id, 'nombre', v)} placeholder="Nombre del producto" width="w-48" />
                                    )}
                                </td>
                            )}

                            {cols.barras && (
                                <td className="p-4 font-mono text-blue-600">
                                    <CeldaEditable valor={p.codigo_barras} onChange={(v) => onUpdate(p.id, 'codigo_barras', v)} placeholder="Sin Código" width="w-32" />
                                </td>
                            )}

                            {cols.sku && (
                                <td className="p-4 text-slate-600">
                                    <div>
                                        {p.folio ? (p.sku || 'Sin SKU') : (<CeldaEditable valor={p.sku} onChange={(v) => onUpdate(p.id, 'sku', v)} placeholder="Escribe SKU" width="w-24" />)}
                                    </div>
                                    <div className="text-xs text-slate-400">{p.unidades} pza(s)</div>
                                </td>
                            )}

                            {cols.cantidades && (
                                <td className="p-4 text-center">
                                    <div className="text-slate-400 text-xs">Entró: {p.cantidad_inicial}</div>
                                    <div className={`inline-block px-2 py-1 rounded-full text-xs font-bold ${p.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>Stock: {p.stock}</div>
                                </td>
                            )}

                            {cols.tasa && (<td className="p-4 text-center text-slate-500">{p.tasa === 0 ? '0%' : `${(p.tasa * 100).toFixed(0)}%`}</td>)}
                            {cols.descuento && (<td className="p-4 text-right text-green-600 font-medium">{p.descuento_compra > 0 ? `-$${p.descuento_compra.toFixed(2)}` : '$0.00'}</td>)}
                            {cols.costo && (<td className="p-4 text-right text-slate-800 font-bold">${p.precio_compra.toFixed(2)}</td>)}

                            {cols.venta && (
                                <td className={`p-4 text-right font-bold ${p.precio_venta === 0 ? 'bg-yellow-50' : ''}`} onClick={(e) => e.stopPropagation()}>
                                    <div className="flex items-center justify-end gap-1">
                                        <span className="text-slate-400">$</span>
                                        <input
                                            type="number" value={p.precio_venta === 0 ? '' : p.precio_venta}
                                            onChange={(e) => onUpdate(p.id, 'precio_venta', parseFloat(e.target.value) || 0)}
                                            placeholder="0.00"
                                            className={`w-20 text-right bg-transparent border-b border-slate-300 focus:border-blue-500 outline-none ${p.precio_venta === 0 ? 'text-yellow-600' : 'text-green-700'}`}
                                        />
                                    </div>
                                </td>
                            )}

                            {cols.ubicacion && (
                                <td className="p-4" onClick={(e) => e.stopPropagation()}>
                                    <SelectorUbicacion
                                        valor={p.ubicacion}
                                        onChange={(v) => onUpdate(p.id, 'ubicacion', v)}
                                        className={`border-b border-transparent hover:border-slate-300 focus:outline-none text-sm font-medium ${!p.ubicacion ? 'text-slate-400 italic' : 'text-blue-700'}`}
                                    />
                                </td>
                            )}

                            {cols.condicion && (
                                <td className="p-4" onClick={(e) => e.stopPropagation()}>
                                    <SelectorCondicion
                                        valor={p.condicion}
                                        onChange={(v) => onUpdate(p.id, 'condicion', v)}
                                        className="border-b border-transparent hover:border-slate-300 focus:outline-none text-slate-600 text-sm"
                                    />
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};