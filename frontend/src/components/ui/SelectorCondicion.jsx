/**
 * Selector desplegable de condición del producto.
 * Componente DRY reutilizado en TablaInventario y PanelDetalles.
 * @param {Object} props
 * @param {string} props.valor - Condición seleccionada actualmente.
 * @param {function} props.onChange - Callback con el nuevo valor seleccionado.
 * @param {string} [props.className] - Clases CSS adicionales para el select.
 */
export const SelectorCondicion = ({ valor, onChange, className = "" }) => (
  <select
    value={valor || 'Sin Condición'}
    onChange={(e) => onChange(e.target.value)}
    className={`bg-transparent outline-none cursor-pointer ${className}`}
  >
    <option value="Nuevo">Nuevo</option>
    <option value="Saldo">Saldo</option>
    <option value="Incompleto">Incompleto</option>
    <option value="Sin Condición">Sin Condición</option>
  </select>
);
