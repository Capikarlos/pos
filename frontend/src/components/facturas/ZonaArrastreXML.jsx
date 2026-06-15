import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileCode } from 'lucide-react';

export const ZonaArrastreXML = ({ onArchivosSeleccionados }) => {
  
  // Esta función se dispara automáticamente cuando sueltas los archivos en el recuadro
  const onDrop = useCallback((acceptedFiles) => {
    // Filtramos por seguridad para asegurar que solo pasen archivos .xml
    const archivosXML = acceptedFiles.filter(file => file.name.toLowerCase().endsWith('.xml'));
    if (archivosXML.length > 0) {
      onArchivosSeleccionados(archivosXML);
    } else {
      alert("Por favor, sube únicamente archivos XML.");
    }
  }, [onArchivosSeleccionados]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: { 'text/xml': ['.xml'] } // Bloquea PDFs o imágenes desde el navegador
  });

  // Estilos en línea para asegurar que se vea bonito y profesional inmediatamente
  const dropzoneStyles = {
    border: isDragActive ? '3px dashed #3b82f6' : '3px dashed #cbd5e1',
    backgroundColor: isDragActive ? '#eff6ff' : '#f8fafc',
    padding: '40px',
    borderRadius: '12px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '250px'
  };

  return (
    <div {...getRootProps()} style={dropzoneStyles}>
      <input {...getInputProps()} />
      
      {isDragActive ? (
        <>
          <UploadCloud size={64} color="#3b82f6" />
          <h3 style={{ color: '#3b82f6', marginTop: '15px', fontSize: '1.2rem' }}>
            ¡Suelta tus facturas aquí!
          </h3>
        </>
      ) : (
        <>
          <FileCode size={64} color="#94a3b8" />
          <h3 style={{ color: '#334155', marginTop: '15px', fontSize: '1.2rem' }}>
            Arrastra y suelta tus XML de Costco aquí
          </h3>
          <p style={{ color: '#64748b', marginTop: '8px' }}>
            O haz clic para explorar en tu computadora
          </p>
        </>
      )}
    </div>
  );
};