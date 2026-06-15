/**
 * Selector desplegable de ubicación (sucursal/tienda).
 * Componente DRY reutilizado en TablaInventario y PanelDetalles.
 * @param {Object} props
 * @param {string} props.valor - Ubicación seleccionada actualmente.
 * @param {function} props.onChange - Callback con el nuevo valor seleccionado.
 * @param {string} [props.className] - Clases CSS adicionales para el select.
 */
export const SelectorUbicacion = ({ valor, onChange, className = "" }) => (
  <select
    value={valor || ''}
    onChange={(e) => onChange(e.target.value)}
    className={`bg-transparent outline-none cursor-pointer ${className}`}
  >
    <option value="">Sin Ubicación</option>
    <option value="Tuxtepec">Tuxtepec</option>
    <option value="Uxpanapa">Uxpanapa</option>
    {/* Preserva ubicaciones que vengan de la BD y no estén en la lista fija */}
    {valor && valor !== "Tuxtepec" && valor !== "Uxpanapa" && (
      <option value={valor}>{valor}</option>
    )}
  </select>
);
