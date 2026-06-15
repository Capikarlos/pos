"""
Router de endpoints para el módulo de Inventario.
Expone las operaciones de lectura, actualización individual y actualización masiva.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Any, List, Optional
from services.db_service import InventarioDBService

router = APIRouter(prefix="/api/inventario", tags=["Inventario"])


# ─── Schemas de validación (Pydantic) ────────────────────────────────────────

class VarianteSchema(BaseModel):
    """Estructura de una variante de talla/color para validación."""
    id: Optional[Any] = None
    talla: str
    color: str
    stock: int


class ActualizacionCampoSchema(BaseModel):
    """Estructura para actualizar un solo campo de un registro de inventario."""
    id_inventario: int
    campo: str
    valor: Any


class ActualizacionCompletaSchema(BaseModel):
    """Estructura para guardar todos los cambios del panel lateral de React."""
    id_inventario: int
    nombre: str
    codigo_barras: Optional[str] = ""
    sku: Optional[str] = ""
    ubicacion: Optional[str] = ""
    condicion: str
    descripcion: Optional[str] = ""
    precio_compra: float
    precio_venta: float
    stock: int
    variantes: List[VarianteSchema]


# ─── Endpoints ───────────────────────────────────────────────────────────────

@router.get("/")
def obtener_catalogo():
    """Devuelve el inventario completo con folios, productos, artículos y variantes."""
    try:
        inventario = InventarioDBService.obtener_inventario_completo()
        return {"status": "success", "data": inventario}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/actualizar")
def actualizar_campo_individual(datos: ActualizacionCampoSchema):
    """
    Actualiza un solo campo de un registro de inventario.
    Usado por el autoguardado silencioso de la tabla principal.
    """
    try:
        exito = InventarioDBService.actualizar_campo(
            datos.id_inventario, datos.campo, datos.valor
        )
        if exito:
            return {"status": "success", "message": "Campo actualizado"}
        raise HTTPException(
            status_code=400, detail="No se pudo actualizar el campo"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/actualizar_completo")
def actualizar_inventario_completo(datos: ActualizacionCompletaSchema):
    """
    Guarda de golpe todos los cambios del panel lateral (nombre, precios, variantes, etc.).
    Usado por el botón 'Guardar Cambios' del PanelDetalles.
    """
    try:
        exito = InventarioDBService.actualizar_inventario_completo(datos.dict())
        if exito:
            return {
                "status": "success",
                "message": "Ficha técnica y variantes actualizadas con éxito",
            }
        raise HTTPException(
            status_code=400, detail="La base de datos rechazó la actualización"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
