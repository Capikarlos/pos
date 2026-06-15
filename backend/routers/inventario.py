from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Any, List, Optional
from services.db_service import InventarioDBService

router = APIRouter(prefix="/api/inventario", tags=["Inventario"])


# 1. Estructura de validación para las variantes de ropa individuales
class VarianteSchema(BaseModel):
    id: Optional[Any] = None
    talla: str
    color: str
    stock: int


# 2. Estructura de validación masiva para todo el formulario de React
class ActualizacionCompletaSchema(BaseModel):
    id_inventario: int
    nombre: str
    codigo_barras: Optional[str] = ""
    sku: Optional[str] = ""
    ubicacion: Optional[str] = ""
    condicion: str
    descripcion: Optional[str] = ""
    precio_compra: float
    precio_venta: float
    variantes: List[VarianteSchema]


@router.get("/")
def obtener_catalogo():
    try:
        inventario = InventarioDBService.obtener_inventario_completo()
        return {"status": "success", "data": inventario}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# 3. 🎯 EL NUEVO ENDPOINT MASIVO
@router.put("/actualizar_completo")
def actualizar_inventario_completo(datos: ActualizacionCompletaSchema):
    try:
        # Convertimos el esquema de Pydantic a un diccionario nativo de Python (.dict())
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
