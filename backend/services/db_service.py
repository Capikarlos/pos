from database import get_db_connection
from psycopg2.extras import (
    RealDictCursor,
)  # 🎯 IMPORTANTE: Necesario para que PostgreSQL devuelva diccionarios


class InventarioDBService:

    @staticmethod
    def guardar_factura_completa(
        datos_folio: dict, articulos: list, id_tienda: int = 1
    ):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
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

            # 🚀 LÓGICA DE IDEMPOTENCIA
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
                    # Limpiamos ceros a la izquierda del SKU automáticamente
                    sku_limpio = (
                        str(item.get("sku", "")).lstrip("0") if item.get("sku") else ""
                    )

                    cursor.execute(
                        """
                        INSERT INTO articulo (id_producto, sku, codigo_barras, clave_unidad)
                        VALUES (%s, %s, %s, %s) RETURNING id_articulo;
                    """,
                        (
                            id_producto,
                            sku_limpio,
                            item["codigo_barras"],
                            item["clave_unidad"],
                        ),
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
            conn.commit()
            return "nuevo"

        except Exception as e:
            conn.rollback()
            print(f"❌ Error en SQL: {str(e)}")
            raise e

        finally:
            if not cursor.closed:
                cursor.close()
            if not conn.closed:
                conn.close()

    # EXTRACCIÓN DE CATÁLOGO
    @staticmethod
    def obtener_inventario_completo():
        """
        Extrae todo el inventario uniendo Folios, Productos, Artículos y Variantes.
        Devuelve una lista de diccionarios lista para ser consumida por React.
        """
        conn = get_db_connection()
        cursor = conn.cursor(
            cursor_factory=RealDictCursor
        )  # Usamos RealDictCursor para que FastAPI pueda convertirlo a JSON fácilmente

        query = """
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
        """

        try:
            cursor.execute(query)
            resultados = cursor.fetchall()
            return resultados
        except Exception as e:
            print(f"❌ Error al obtener el inventario: {e}")
            return []
        finally:
            if not cursor.closed:
                cursor.close()
            if not conn.closed:
                conn.close()

    @staticmethod
    def actualizar_campo(id_inventario: int, campo: str, valor):
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            campos_inventario = [
                "precio_venta",
                "condicion",
                "descripcion",
            ]  # Lista blanca de seguridad: Solo permitimos editar campos de la tabla inventario

            if campo in campos_inventario:
                query = f"UPDATE inventario SET {campo} = %s WHERE id_inventario = %s;"
                cursor.execute(query, (valor, id_inventario))

            elif campo == "ubicacion":
                if not valor:  # Si el usuario selecciona "Sin Ubicación"
                    cursor.execute(
                        "UPDATE inventario SET id_tienda = NULL WHERE id_inventario = %s;",
                        (id_inventario,),
                    )
                else:
                    # Buscamos el ID de la tienda (Tuxtepec = 1, Uxpanapa = 2)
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

            conn.commit()
            return True
        except Exception as e:
            conn.rollback()
            print(f"❌ Error al actualizar {campo}: {e}")
            return False
        finally:
            if not cursor.closed:
                cursor.close()
            if not conn.closed:
                conn.close()

    @staticmethod
    def actualizar_inventario_completo(datos: dict):
        """
        Guarda de un solo golpe todos los cambios del panel lateral estilo Notion.
        Actualiza Inventario, Producto, Artículo y reemplaza el desglose de variantes.
        """
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            id_inventario = datos["id_inventario"]

            # 1. Verificar si el lote tiene un folio asignado (para aplicar reglas de bloqueo)
            cursor.execute(
                """
                SELECT id_articulo, id_folio FROM inventario WHERE id_inventario = %s;
            """,
                (id_inventario,),
            )
            res_inv = cursor.fetchone()
            if not res_inv:
                return False

            # Validamos si es un diccionario o tupla según el tipo de cursor base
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

            # 2. Resolver el ID de la tienda según el nombre de la sucursal (Ubicación)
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

            # 3. ACTUALIZAR LA TABLA INVENTARIO (Costos, Precios y Condiciones)
            cursor.execute(
                """
                UPDATE inventario 
                SET precio_compra = %s, precio_venta = %s, condicion = %s, descripcion = %s, id_tienda = %s
                WHERE id_inventario = %s;
            """,
                (
                    datos["precio_compra"],
                    datos["precio_venta"],
                    datos["condicion"],
                    datos["descripcion"],
                    id_tienda,
                    id_inventario,
                ),
            )

            # 4. APLICAR REGLAS DE NEGOCIO (Bloqueos del SAT vs Manual)
            if not tiene_folio:
                # Si es un ingreso manual libre, se puede cambiar el nombre del producto maestro y el SKU
                cursor.execute(
                    "UPDATE producto SET nombre = %s WHERE id_producto = %s;",
                    (datos["nombre"], id_producto),
                )
                cursor.execute(
                    """
                    UPDATE articulo SET sku = %s, codigo_barras = %s WHERE id_articulo = %s;
                """,
                    (datos["sku"], datos["codigo_barras"], id_articulo),
                )
            else:
                # Si viene de un XML oficial, el nombre y SKU están blindados, solo actualizamos el código de barras
                cursor.execute(
                    """
                    UPDATE articulo SET codigo_barras = %s WHERE id_articulo = %s;
                """,
                    (datos["codigo_barras"], id_articulo),
                )

            # 5. ACTUALIZAR LAS VARIANTES (Tallas y Colores)
            # El método más eficiente y seguro: Eliminamos el desglose anterior e insertamos el nuevo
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

            conn.commit()
            return True
        except Exception as e:
            conn.rollback()
            print(f"❌ Error al actualizar inventario completo: {e}")
            return False
        finally:
            if not cursor.closed:
                cursor.close()
            if not conn.closed:
                conn.close()
