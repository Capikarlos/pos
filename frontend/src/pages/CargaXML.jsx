import { useState } from 'react';
import { ZonaArrastreXML } from '../components/facturas/ZonaArrastreXML';
import { subirMultiplesXML } from '../api/facturas';
import { CheckCircle, AlertCircle, AlertTriangle } from 'lucide-react'; // 🎯 Añadido AlertTriangle

export default function CargaXML() {
  const [archivosListos, setArchivosListos] = useState([]);
  const [estado, setEstado] = useState('esperando'); 
  const [resumen, setResumen] = useState(null);

  const procesarArchivos = async (archivos) => {
    setArchivosListos(archivos);
    setEstado('cargando');

    try {
      const respuesta = await subirMultiplesXML(archivos);
      setResumen(respuesta);
      setEstado('exito');
    } catch (error) {
      setEstado('error');
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '40px auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: '2rem', color: '#1e293b', marginBottom: '10px' }}>
        Inyección de Inventario
      </h1>
      <p style={{ color: '#64748b', marginBottom: '30px' }}>
        Sube los archivos CFDI 4.0 (XML) de Costco. El sistema calculará impuestos, descuentos y costos netos automáticamente.
      </p>

      {estado === 'esperando' && (
        <ZonaArrastreXML onArchivosSeleccionados={procesarArchivos} />
      )}

      {estado === 'cargando' && (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h2 style={{ color: '#3b82f6' }}>Procesando y guardando en Base de Datos...</h2>
        </div>
      )}

      {estado === 'exito' && (
        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', padding: '30px', borderRadius: '8px' }}>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <CheckCircle size={48} color="#22c55e" style={{ margin: '0 auto' }} />
            <h2 style={{ color: '#1e293b', marginTop: '15px' }}>Reporte de Carga</h2>
          </div>

          {/* 🎯 LA MAGIA VISUAL: Lista detallada por cada archivo */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '30px' }}>
            {resumen?.resumen?.map((archivo, index) => (
              <div key={index} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '15px', borderRadius: '8px',
                backgroundColor: archivo.estado_folio === 'duplicado' ? '#fefce8' : '#f0fdf4',
                border: `1px solid ${archivo.estado_folio === 'duplicado' ? '#fef08a' : '#bbf7d0'}`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  {archivo.estado_folio === 'duplicado' ? (
                    <AlertTriangle size={24} color="#eab308" />
                  ) : (
                    <CheckCircle size={24} color="#22c55e" />
                  )}
                  <span style={{ fontWeight: '500', color: '#334155' }}>{archivo.archivo_origen}</span>
                </div>

                <span style={{ fontWeight: 'bold', color: archivo.estado_folio === 'duplicado' ? '#ca8a04' : '#15803d' }}>
                  {archivo.estado_folio === 'duplicado' 
                    ? 'Folio Existente (Ignorado)' 
                    : `Guardado (${archivo.total_articulos_guardados} artículos)`}
                </span>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <button 
              onClick={() => setEstado('esperando')}
              style={{ padding: '12px 24px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Subir más facturas
            </button>
          </div>
        </div>
      )}

      {estado === 'error' && (
        <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
          <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto' }} />
          <h2 style={{ color: '#991b1b', marginTop: '15px' }}>Error de Conexión</h2>
          <p style={{ color: '#b91c1c' }}>Asegúrate de que el servidor de Python (FastAPI) esté encendido y sin errores.</p>
          <button 
            onClick={() => setEstado('esperando')}
            style={{ marginTop: '20px', padding: '10px 20px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
          >
            Reintentar
          </button>
        </div>
      )}
    </div>
  );
}