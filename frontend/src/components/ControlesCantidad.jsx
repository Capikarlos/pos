import { Plus, Minus, Trash2 } from 'lucide-react';

// Agregamos "claseExtra" para poder inyectarle diseños desde afuera
export default function ControlesCantidad({ cantidad, stockMaximo, alSumar, alRestar, claseExtra = "w-32" }) {
  const alcanzoLimite = cantidad >= stockMaximo;

  return (
    // Reemplazamos el w-32 fijo por nuestra variable dinámica
    <div className={`flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-1 ${claseExtra}`}>
      <button 
        onClick={(e) => { e.stopPropagation(); alRestar(); }}
        className="p-1.5 text-blue-600 hover:bg-blue-200 rounded-md transition-colors"
      >
        {cantidad === 1 ? <Trash2 size={16} className="text-red-500" /> : <Minus size={16} />}
      </button>
      
      <span className="font-black text-blue-800 text-sm">
        {cantidad}
      </span>
      
      <button 
        onClick={(e) => { e.stopPropagation(); alSumar(); }}
        disabled={alcanzoLimite}
        className={`p-1.5 rounded-md transition-colors ${
          alcanzoLimite 
            ? 'text-blue-300 cursor-not-allowed' 
            : 'text-blue-600 hover:bg-blue-200'
        }`}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}