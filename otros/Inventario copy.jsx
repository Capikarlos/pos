import { useState } from 'react';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';

// 1. Datos simulados (Mock) idénticos a los del PDF de tu factura
const datosCostco = [
  { id: 1, sku: '0617667', nombre: 'KÉTCHUP 2/1 KG HEINZ', stock: 24, precio: 87.90, estado: 'Nuevo' },
  { id: 2, sku: '0683658', nombre: 'PANTALÓN PARA DAMA MODER AMBITION', stock: 5, precio: 428.45, estado: 'Saldo' },
  { id: 3, sku: '1819484', nombre: 'JUEGO DE DOS MALETAS BLACKSTONE', stock: 0, precio: 3447.42, estado: 'Nuevo' },
  { id: 4, sku: '1971614', nombre: 'HIDROLAVADORA PORTÁTIL FANTTIK', stock: 2, precio: 1464.66, estado: 'Saldo' },
  { id: 5, sku: '0658399', nombre: 'EDULCORANTE EN POLVO SPLENDA', stock: 15, precio: 275.00, estado: 'Nuevo' },
];

// 2. Definimos las reglas de las columnas para TanStack
const columnas = [
  { header: 'SKU', accessorKey: 'sku' },
  { header: 'Producto', accessorKey: 'nombre' },
  {
    header: 'Stock',
    accessorKey: 'stock',
    cell: (info) => {
      const valor = info.getValue();
      // Si el stock es 0, lo pintamos de rojo para alertar al cajero
      return (
        <span className={`font-bold ${valor === 0 ? 'text-red-500' : 'text-slate-700'}`}>
          {valor} pzas
        </span>
      );
    }
  },
  {
    header: 'Precio Venta',
    accessorKey: 'precio',
    cell: (info) => `$ ${info.getValue().toFixed(2)}`
  },
  {
    header: 'Condición',
    accessorKey: 'estado',
    cell: (info) => {
      const estado = info.getValue();
      // Etiqueta visual dependiendo si es mercancía nueva o de saldo
      return (
        <span className={`px-2 py-1 rounded text-xs font-semibold ${
          estado === 'Saldo' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
        }`}>
          {estado}
        </span>
      );
    }
  }
];

export default function Inventario() {
  const [data] = useState(datosCostco);

  // 3. Inicializamos el "motor" de TanStack Table
  const tabla = useReactTable({
    data,
    columns: columnas,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Cabecera de la tabla */}
      <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-white">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Catálogo e Inventario</h2>
          <p className="text-sm text-slate-500">Gestiona tus productos y lotes de almacén.</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm">
          + Nuevo Producto
        </button>
      </div>

      {/* Renderizado de la tabla HTML controlada por TanStack */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            {tabla.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id} className="bg-slate-50 border-b border-slate-200">
                {headerGroup.headers.map(header => (
                  <th key={header.id} className="p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {tabla.getRowModel().rows.map(row => (
              <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="p-4 text-sm text-slate-700">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}