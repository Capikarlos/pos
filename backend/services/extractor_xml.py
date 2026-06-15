import xml.etree.ElementTree as ET
import pandas as pd
from typing import Tuple

class ExtractorCFDI:
    @staticmethod
    def procesar_xml(xml_bytes: bytes) -> Tuple[dict, list]:
        """
        Recibe XML subido desde React, extrae los datos 
        y devuelve un diccionario del folio y una lista de artículos.
        """
        # En lugar de ET.parse(archivo), leemos los bytes directamente de la memoria RAM
        root = ET.fromstring(xml_bytes.decode('utf-8'))

        ns = {
            'cfdi': 'http://www.sat.gob.mx/cfd/4',
            'tfd': 'http://www.sat.gob.mx/TimbreFiscalDigital'
        }
        
        # Inicializamos variables para evitar errores si el XML no tiene impuestos
        iva_total = 0.0
        base_tasa_16 = 0.0
        base_tasa_0 = 0.0

        # ==========================================
        # IMPUESTOS GLOBALES
        # ==========================================
        impuesto = root.find('./cfdi:Impuestos', ns)
        if impuesto is not None:
            iva_total = float(impuesto.get('TotalImpuestosTrasladados', 0))
            traslados_globales = impuesto.findall('.//cfdi:Traslado', ns)
            
            for t in traslados_globales:
                tasa_cuota = float(t.get('TasaOCuota', 0.0))
                base_importe = float(t.get('Base', 0.0))
                
                if round(tasa_cuota, 2) == 0.16:
                    base_tasa_16 = base_importe
                elif round(tasa_cuota, 2) == 0.00:
                    base_tasa_0 = base_importe

        # ==========================================
        # DATOS DEL FOLIO
        # ==========================================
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

        # ==========================================
        # DATOS DE LOS ARTÍCULOS
        # ==========================================
        conceptos = root.findall('.//cfdi:Concepto', ns)
        articulos = []
        
        for i in conceptos:
            sku = i.get('NoIdentificacion', "0").lstrip('0')
            
            tasa = 0.0
            base = 0.0
            
            traslado = i.find('.//cfdi:Impuestos//cfdi:Traslado', ns)
            if traslado is not None:
                base = float(traslado.get('Base', 0))
                tasa = float(traslado.get('TasaOCuota', 0.0))
            else:
                base = float(i.get('Importe', 0)) - float(i.get('Descuento', 0))

            articulos.append({
                'sku': sku,
                'codigo_barras': f"COSTCO-{sku}", 
                'nombre': i.get('Descripcion', ''),
                'cantidad': float(i.get('Cantidad', 0)),
                'clave_unidad': i.get('ClaveUnidad', ''),
                'vu_ai': float(i.get('ValorUnitario', 0)),
                'importe_ai': float(i.get('Importe', 0)),
                'descuento_ai': float(i.get('Descuento', 0)),
                'total_ai': base,
                'tasa': tasa,
            })

        # ==========================================
        # MATEMÁTICA CON PANDAS
        # ==========================================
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

        # Convertimos el DataFrame a una lista de diccionarios JSON para la API
        df_inventario = df.to_dict(orient='records')

        return datos_folio, df_inventario