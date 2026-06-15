from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import facturas
from routers import facturas
from routers import inventario

# Inicializamos la aplicación FastAPI
app = FastAPI(
    title="POS",
    description="Backend para el control de inventario y ventas.",
    version="1.0.0"
)

# CONFIGURACIÓN DE CORS es pa que frontend en React (correrá en otro puerto) tenga permiso de hablar con este backend de Python sin que el navegador lo bloquee.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"], # Permite GET, POST, PUT, DELETE.
    allow_headers=["*"],
)

# REGISTRO DE RUTAS (Endpoints) Aquí le decimos a la app principal que incluya las rutas que crearemos en otros archivos
app.include_router(facturas.router)
app.include_router(inventario.router)

# Ruta base de prueba
@app.get("/", tags=["Sistema"])
def estado_sistema():
    return {
        "estado": "Operativo",
        "mensaje": "Todo esta bien",
        "version": "1.0.0"
    }