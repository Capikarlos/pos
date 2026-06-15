import { useState, useRef, useEffect } from 'react';
import { Search } from 'lucide-react';

export const InputSugerencias = ({
    valor,
    onChange,
    onSelect,
    catalogo,
    placeholder = "Escribe para buscar...",
    tipoBusqueda = "nombre" // puede ser 'nombre', 'sku' o 'codigo_barras'
}) => {
    const [sugerencias, setSugerencias] = useState([]);
    const [mostrarMenu, setMostrarMenu] = useState(false);
    const wrapperRef = useRef(null);

    // Cierra el menú si haces clic afuera
    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setMostrarMenu(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const manejarCambio = (e) => {
        const texto = e.target.value;
        onChange(texto);

        if (texto.length > 1) {
            // Filtra el catálogo buscando coincidencias
            const filtradas = catalogo.filter(item => {
                const campoAComparar = item[tipoBusqueda] ? String(item[tipoBusqueda]).toLowerCase() : '';
                return campoAComparar.includes(texto.toLowerCase());
            });
            // Quitamos duplicados para no mostrar 5 veces el mismo producto
            const unicas = Array.from(new Set(filtradas.map(a => a.nombre))).map(nombre => filtradas.find(a => a.nombre === nombre));

            setSugerencias(unicas);
            setMostrarMenu(true);
        } else {
            setMostrarMenu(false);
        }
    };

    const seleccionarSugerencia = (item) => {
        onSelect(item); // Dispara la función para rellenar los demás campos
        setMostrarMenu(false);
    };

    return (
        <div className="relative w-full" ref={wrapperRef}>
            <input
                type="text"
                value={valor || ''}
                onChange={manejarCambio}
                onFocus={() => valor?.length > 1 && setMostrarMenu(true)}
                placeholder={placeholder}
                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 focus:border-blue-500 rounded p-2 outline-none transition-colors text-slate-700"
            />

            {/* MENÚ FLOTANTE DE SUGERENCIAS */}
            {mostrarMenu && sugerencias.length > 0 && (
                <ul className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-60 overflow-y-auto divide-y divide-slate-100">
                    {sugerencias.map((sug, idx) => (
                        <li
                            key={idx}
                            onClick={() => seleccionarSugerencia(sug)}
                            className="p-3 hover:bg-blue-50 cursor-pointer transition-colors flex flex-col"
                        >
                            <span className="font-bold text-slate-800 text-sm">{sug.nombre}</span>
                            <div className="flex gap-3 mt-1 text-xs text-slate-500 font-mono">
                                {sug.codigo_barras && <span>Cód: {sug.codigo_barras}</span>}
                                {sug.sku && <span>SKU: {sug.sku}</span>}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};