"""
Extractor de datos fiscales de archivos CFDI 4.0 (XML del SAT).
Procesa los XML de Costco para extraer folios, artículos, impuestos y calcular costos netos.
"""
import xml.etree.ElementTree as ET
import pandas as pd
from typing import Tuple


class ExtractorCFDI:
    """Procesador de archivos XML CFDI 4.0 para extracción de datos de inventario."""

    @staticmethod
    def procesar_xml(xml_bytes: bytes) -> Tuple[dict, list]:
        """
        Recibe XML subido desde React, extrae los datos fiscales
        y devuelve un diccionario del folio y una lista de artículos con costos calculados.

        Args:
            xml_bytes: Contenido binario del archivo XML.

        Returns:
            Tupla (datos_folio, lista_articulos) donde:
            - datos_folio: dict con folio, fecha, lugar, subtotal, descuento, iva, total.
            - lista_articulos: lista de dicts con sku, nombre, cantidad, precios, etc.
        """
        root = ET.fromstring(xml_bytes.decode('utf-8'))

        espacios_nombres = {
            'cfdi': 'http://www.sat.gob.mx/cfd/4',
            'tfd': 'http://www.sat.gob.mx/TimbreFiscalDigital'
        }

        # Inicializamos variables para evitar errores si el XML no tiene impuestos
        iva_total = 0.0
        base_tasa_16 = 0.0
        base_tasa_0 = 0.0

        # ── IMPUESTOS GLOBALES ──
        impuesto = root.find('./cfdi:Impuestos', espacios_nombres)
        if impuesto is not None:
            iva_total = float(impuesto.get('TotalImpuestosTrasladados', 0))
            traslados_globales = impuesto.findall('.//cfdi:Traslado', espacios_nombres)

            for traslado in traslados_globales:
                tasa_cuota = float(traslado.get('TasaOCuota', 0.0))
                base_importe = float(traslado.get('Base', 0.0))

                if round(tasa_cuota, 2) == 0.16:
                    base_tasa_16 = base_importe
                elif round(tasa_cuota, 2) == 0.00:
                    base_tasa_0 = base_importe

        # ── DATOS DEL FOLIO ──
        datos_folio = {
            "folio": root.get('Serie', '') + root.get('Folio', ''),
            "fecha": root.get('Fecha', ''),
            "lugar": root.get('LugarExpedicion', ''),
            "subtotal_ai": float(root.get('SubTotal', 0)),
            "descuento_ai": float(root.get('Descuento', 0)),
            "total_ai": float(root.get('Total', 0)),
            "iva": iva_total,
            "mercancia_tasa_16": base_tasa_16,
            "mercancia_tasa_0": base_tasa_0
        }

        # ── DATOS DE LOS ARTÍCULOS ──
        conceptos = root.findall('.//cfdi:Concepto', espacios_nombres)
        articulos = []

        for concepto in conceptos:
            sku = concepto.get('NoIdentificacion', "0").lstrip('0')

            tasa = 0.0
            base = 0.0

            traslado_concepto = concepto.find('.//cfdi:Impuestos//cfdi:Traslado', espacios_nombres)
            if traslado_concepto is not None:
                base = float(traslado_concepto.get('Base', 0))
                tasa = float(traslado_concepto.get('TasaOCuota', 0.0))
            else:
                base = float(concepto.get('Importe', 0)) - float(concepto.get('Descuento', 0))

            articulos.append({
                'sku': sku,
                'codigo_barras': f"COSTCO-{sku}",
                'nombre': concepto.get('Descripcion', ''),
                'cantidad': float(concepto.get('Cantidad', 0)),
                'clave_unidad': concepto.get('ClaveUnidad', ''),
                'vu_ai': float(concepto.get('ValorUnitario', 0)),
                'importe_ai': float(concepto.get('Importe', 0)),
                'descuento_ai': float(concepto.get('Descuento', 0)),
                'total_ai': base,
                'tasa': tasa,
            })

        # ── CÁLCULOS FINANCIEROS CON PANDAS ──
        df = pd.DataFrame(articulos)
        df['folio'] = datos_folio['folio']

        factor = 1 + df['tasa']
        df['vu'] = df['vu_ai'] * factor
        df['importe'] = df['importe_ai'] * factor
        df['descuento'] = df['descuento_ai'] * factor
        df['descuento_unitario'] = (df['descuento_ai'] * factor) / df['cantidad']
        df['total'] = df['total_ai'] * factor
        df['precio_compra'] = df['total'] / df['cantidad']

        columnas_dinero = [
            'vu_ai', 'importe_ai', 'descuento_ai', 'total_ai',
            'vu', 'importe', 'descuento', 'descuento_unitario',
            'total', 'precio_compra'
        ]
        df[columnas_dinero] = df[columnas_dinero].round(2)

        # Convertimos el DataFrame a una lista de diccionarios para la API
        lista_inventario = df.to_dict(orient='records')

        return datos_folio, lista_inventario