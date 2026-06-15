"""
Router de endpoints para el módulo de Facturas (Carga de XML CFDI).
Recibe archivos XML desde React, los procesa y guarda en la base de datos.
"""
from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List
from services.extractor_xml import ExtractorCFDI
from services.db_service import InventarioDBService

router = APIRouter(prefix="/api/facturas", tags=["Compras Costco"])


@router.post("/subir-xml")
async def procesar_multiples_xml(archivos: List[UploadFile] = File(...)):
    """
    Recibe uno o más archivos XML CFDI 4.0, extrae los datos fiscales
    y los inyecta en la base de datos. Implementa idempotencia por folio.

    Returns:
        Resumen con el estado de cada archivo procesado (nuevo/duplicado/error).
    """
    resultados_totales = []

    for archivo in archivos:
        if not archivo.filename.lower().endswith(".xml"):
            continue

        try:
            contenido_bytes = await archivo.read()
            folio_data, df_inventario = ExtractorCFDI.procesar_xml(contenido_bytes)

            estado_inyeccion = InventarioDBService.guardar_factura_completa(
                datos_folio=folio_data, articulos=df_inventario
            )

            resultados_totales.append({
                "archivo_origen": archivo.filename,
                "folio_registrado": folio_data["folio"],
                "total_articulos_guardados": len(df_inventario),
                "estado_folio": estado_inyeccion,
            })

        except Exception as e:
            print(f"Error procesando {archivo.filename}: {e}")
            resultados_totales.append({
                "archivo_origen": archivo.filename,
                "error": str(e),
            })

    if not resultados_totales:
        raise HTTPException(
            status_code=400, detail="No se procesó ningún archivo XML válido."
        )

    return {
        "estado": "exito",
        "facturas_guardadas_en_sql": len(resultados_totales),
        "resumen": resultados_totales,
    }