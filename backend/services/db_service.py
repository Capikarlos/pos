"""
Servicio de acceso a datos para el módulo de Inventario.
Encapsula todas las operaciones SQL contra PostgreSQL.
No modifica el esquema de la base de datos.
"""
from contextlib import contextmanager
from database import get_db_connection
from psycopg2.extras import RealDictCursor


# ─── Context Manager para conexiones ──────────────────────────────────────────
# Elimina el patrón repetitivo de conn/cursor/try/commit/rollback/finally/close
# que se usaba en cada método del servicio.

@contextmanager
def _transaccion(cursor_factory=None):
    """
    Context manager que abre una conexión, ejecuta el bloque dentro de una
    transacción y garantiza commit/rollback + cierre de recursos.

    Uso:
        with _transaccion() as (conn, cursor):
            cursor.execute(...)
    """
    conn = get_db_connection()
    cursor = conn.cursor(cursor_factory=cursor_factory) if cursor_factory else conn.cursor()
    try:
        yield conn, cursor
        conn.commit()
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        if not cursor.closed:
            cursor.close()
        if not conn.closed:
            conn.close()


# ─── Mapeo de campos editables (Seguridad SQL) ───────────────────────────────
# Evita f-strings con nombres de columna dinámicos.
# Solo los campos listados aquí son actualizables desde la API.

_CAMPOS_INVENTARIO = {
    "precio_venta": "precio_venta",
    "condicion": "condicion",
    "descripcion": "descripcion",
}


class InventarioDBService:
    """Servicio estático para operaciones CRUD sobre el inventario."""

    @staticmethod
    def guardar_factura_completa(datos_folio: dict, articulos: list, id_tienda: int = 1):
        """
        Inserta un folio y sus artículos asociados en la base de datos.
        Implementa idempotencia: si el folio ya existe, retorna 'duplicado' sin insertar nada.

        Args:
            datos_folio: Diccionario con los campos del folio (folio, fecha, lugar, etc.).
            articulos: Lista de diccionarios con los datos de cada artículo.
            id_tienda: ID de la tienda destino (por defecto 1).

        Returns:
            'nuevo' si se insertó correctamente, 'duplicado' si el folio ya existía.
        """
        with _transaccion() as (conn, cursor):
            # 1. GUARDAR EL FOLIO
            cursor.execute(
                """
                INSERT INTO folio (folio, fecha, lugar, subtotal, descuento, iva, total, mercancia_tasa_16, mercancia_tasa_0)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (folio) DO NOTHING
                RETURNING id_folio;
            """,
                (
                    datos_folio["folio"],
                    datos_folio["fecha"],
                    datos_folio["lugar"],
                    datos_folio["subtotal_ai"],
                    datos_folio["descuento_ai"],
                    datos_folio["iva"],
                    datos_folio["total_ai"],
                    datos_folio["mercancia_tasa_16"],
                    datos_folio["mercancia_tasa_0"],
                ),
            )

            resultado_folio = cursor.fetchone()

            # Idempotencia: Si el folio ya existe, abortamos sin error
            if not resultado_folio:
                print(
                    f"⚠️ Archivo duplicado: El folio {datos_folio['folio']} ya existe. Abortando inyección de inventario."
                )
                return "duplicado"

            id_folio = resultado_folio["id_folio"]

            # 2. PROCESAR CADA ARTÍCULO
            for item in articulos:
                # A) TABLA PRODUCTO
                cursor.execute(
                    "SELECT id_producto FROM producto WHERE nombre = %s;",
                    (item["nombre"],),
                )
                prod_existente = cursor.fetchone()

                if prod_existente:
                    id_producto = prod_existente["id_producto"]
                else:
                    cursor.execute(
                        """
                        INSERT INTO producto (nombre, categoria) 
                        VALUES (%s, 'Costco General') RETURNING id_producto;
                    """,
                        (item["nombre"],),
                    )
                    id_producto = cursor.fetchone()["id_producto"]

                # B) TABLA ARTÍCULO
                cursor.execute(
                    "SELECT id_articulo FROM articulo WHERE codigo_barras = %s;",
                    (item["codigo_barras"],),
                )
                art_existente = cursor.fetchone()

                if art_existente:
                    id_articulo = art_existente["id_articulo"]
                else:
                    sku_limpio = (
                        str(item.get("sku", "")).lstrip("0") if item.get("sku") else ""
                    )
                    cursor.execute(
                        """
                        INSERT INTO articulo (id_producto, sku, codigo_barras, clave_unidad)
                        VALUES (%s, %s, %s, %s) RETURNING id_articulo;
                    """,
                        (id_producto, sku_limpio, item["codigo_barras"], item["clave_unidad"]),
                    )
                    id_articulo = cursor.fetchone()["id_articulo"]

                # C) TABLA INVENTARIO
                precio_venta_pendiente = 0.00
                cursor.execute(
                    """
                    INSERT INTO inventario 
                    (id_articulo, id_tienda, id_folio, tasa, cantidad_inicial, stock, 
                    descuento_compra, precio_compra, precio_venta, condicion)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, 'Nuevo');
                """,
                    (
                        id_articulo,
                        id_tienda,
                        id_folio,
                        item["tasa"],
                        item["cantidad"],
                        item["cantidad"],
                        item["descuento_unitario"],
                        item["precio_compra"],
                        precio_venta_pendiente,
                    ),
                )

            return "nuevo"

    @staticmethod
    def obtener_inventario_completo():
        """
        Extrae todo el inventario uniendo Folios, Productos, Artículos y Variantes.
        Devuelve una lista de diccionarios lista para ser consumida por React.
        """
        with _transaccion(cursor_factory=RealDictCursor) as (conn, cursor):
            cursor.execute("""
                SELECT 
                    i.id_inventario AS id,
                    f.folio,
                    TO_CHAR(f.fecha, 'YYYY-MM-DD') AS fecha_folio,
                    p.nombre,
                    i.descripcion,
                    a.codigo_barras,
                    a.sku,
                    a.unidades,
                    i.tasa,
                    i.cantidad_inicial,
                    i.stock,
                    i.descuento_compra,
                    i.precio_compra,
                    i.precio_venta,
                    i.condicion,
                    t.nombre AS ubicacion,
                    COALESCE(
                        (SELECT json_agg(json_build_object(
                            'id', v.id_variante,
                            'talla', v.talla,
                            'color', v.color,
                            'stock', v.stock
                        )) 
                        FROM variante_inventario v 
                        WHERE v.id_inventario = i.id_inventario), 
                        '[]'::json
                    ) AS variantes
                FROM inventario i
                JOIN articulo a ON i.id_articulo = a.id_articulo
                JOIN producto p ON a.id_producto = p.id_producto
                LEFT JOIN folio f ON i.id_folio = f.id_folio
                LEFT JOIN tienda t ON i.id_tienda = t.id_tienda
                ORDER BY i.id_inventario DESC;
            """)
            return cursor.fetchall()

    @staticmethod
    def actualizar_campo(id_inventario: int, campo: str, valor):
        """
        Actualiza un solo campo de un registro de inventario.
        Usa un mapeo explícito de campos permitidos para prevenir inyección SQL.

        Args:
            id_inventario: ID del registro en la tabla inventario.
            campo: Nombre lógico del campo ('precio_venta', 'condicion', 'descripcion', 'ubicacion').
            valor: Nuevo valor a asignar.

        Returns:
            True si la actualización fue exitosa, False en caso de error.
        """
        with _transaccion() as (conn, cursor):
            if campo in _CAMPOS_INVENTARIO:
                columna_sql = _CAMPOS_INVENTARIO[campo]
                cursor.execute(
                    f"UPDATE inventario SET {columna_sql} = %s WHERE id_inventario = %s;",
                    (valor, id_inventario),
                )
            elif campo == "ubicacion":
                if not valor:
                    cursor.execute(
                        "UPDATE inventario SET id_tienda = NULL WHERE id_inventario = %s;",
                        (id_inventario,),
                    )
                else:
                    cursor.execute(
                        "SELECT id_tienda FROM tienda WHERE nombre ILIKE %s OR lugar ILIKE %s LIMIT 1",
                        (f"%{valor}%", f"%{valor}%"),
                    )
                    tienda = cursor.fetchone()
                    if tienda:
                        cursor.execute(
                            "UPDATE inventario SET id_tienda = %s WHERE id_inventario = %s;",
                            (tienda[0], id_inventario),
                        )

            return True

    @staticmethod
    def actualizar_inventario_completo(datos: dict):
        """
        Guarda de un solo golpe todos los cambios del panel lateral.
        Actualiza Inventario, Producto, Artículo y reemplaza el desglose de variantes.
        Aplica reglas de negocio: los productos con folio XML tienen nombre/SKU bloqueados.

        Args:
            datos: Diccionario con todos los campos del formulario de React.

        Returns:
            True si la actualización fue exitosa, False si el lote no existe.
        """
        with _transaccion() as (conn, cursor):
            id_inventario = datos["id_inventario"]

            # 1. Verificar existencia y obtener datos del lote
            cursor.execute(
                "SELECT id_articulo, id_folio FROM inventario WHERE id_inventario = %s;",
                (id_inventario,),
            )
            res_inv = cursor.fetchone()
            if not res_inv:
                return False

            if isinstance(res_inv, dict):
                id_articulo = res_inv["id_articulo"]
                tiene_folio = res_inv["id_folio"] is not None
            else:
                id_articulo = res_inv[0]
                tiene_folio = res_inv[1] is not None

            # Obtener el id_producto asociado
            cursor.execute(
                "SELECT id_producto FROM articulo WHERE id_articulo = %s;",
                (id_articulo,),
            )
            res_art = cursor.fetchone()
            id_producto = (
                res_art["id_producto"] if isinstance(res_art, dict) else res_art[0]
            )

            # 2. Resolver el ID de la tienda según la ubicación
            id_tienda = None
            if datos.get("ubicacion"):
                cursor.execute(
                    """
                    SELECT id_tienda FROM tienda 
                    WHERE nombre ILIKE %s OR lugar ILIKE %s LIMIT 1;
                """,
                    (f"%{datos['ubicacion']}%", f"%{datos['ubicacion']}%"),
                )
                tienda = cursor.fetchone()
                id_tienda = (
                    tienda["id_tienda"]
                    if isinstance(tienda, dict)
                    else (tienda[0] if tienda else None)
                )

            # 3. ACTUALIZAR LA TABLA INVENTARIO
            cursor.execute(
                """
                UPDATE inventario 
                SET precio_compra = %s, precio_venta = %s, condicion = %s, descripcion = %s, id_tienda = %s, stock = %s
                WHERE id_inventario = %s;
            """,
                (
                    datos["precio_compra"],
                    datos["precio_venta"],
                    datos["condicion"],
                    datos["descripcion"],
                    id_tienda,
                    datos["stock"],
                    id_inventario,
                ),
            )

            # 4. REGLAS DE NEGOCIO (Bloqueo SAT vs Ingreso Manual)
            if not tiene_folio:
                cursor.execute(
                    "UPDATE producto SET nombre = %s WHERE id_producto = %s;",
                    (datos["nombre"], id_producto),
                )
                cursor.execute(
                    "UPDATE articulo SET sku = %s, codigo_barras = %s WHERE id_articulo = %s;",
                    (datos["sku"], datos["codigo_barras"], id_articulo),
                )
            else:
                cursor.execute(
                    "UPDATE articulo SET codigo_barras = %s WHERE id_articulo = %s;",
                    (datos["codigo_barras"], id_articulo),
                )

            # 5. REEMPLAZAR VARIANTES (delete + insert atómico)
            cursor.execute(
                "DELETE FROM variante_inventario WHERE id_inventario = %s;",
                (id_inventario,),
            )

            for var in datos.get("variantes", []):
                cursor.execute(
                    """
                    INSERT INTO variante_inventario (id_inventario, talla, color, stock)
                    VALUES (%s, %s, %s, %s);
                """,
                    (id_inventario, var["talla"], var["color"], int(var["stock"])),
                )

            return True
