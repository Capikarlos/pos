/**
 * Input de edición inline para celdas de tabla.
 * Se muestra como texto plano hasta que el usuario hace hover o foco.
 * @param {Object} props
 * @param {string} props.valor - Valor actual del campo.
 * @param {function} props.onChange - Callback al cambiar el texto.
 * @param {string} [props.placeholder] - Texto de marcador.
 * @param {string} [props.tipo] - Tipo del input (text, number, etc.).
 * @param {string} [props.width] - Clase de ancho de Tailwind (ej: 'w-24').
 */
export const CeldaEditable = ({ valor, onChange, placeholder, tipo = "text", width = "w-24" }) => (
  <input
    type={tipo}
    value={valor || ''}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    onClick={(e) => e.stopPropagation()}
    className={`bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none px-1 py-1 text-sm ${width}`}
  />
);
