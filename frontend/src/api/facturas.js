/**
 * Capa de comunicación con el backend para el módulo de Facturas/XML.
 * Centraliza las llamadas fetch de carga de archivos CFDI.
 */
import { API_BASE_URL } from "./config";

const API_URL = `${API_BASE_URL}/facturas`;

export const subirMultiplesXML = async (archivos) => {
    // FormData es el equivalente en código a "empaquetar" archivos en una caja para enviarlos por internet
    const formData = new FormData();

    archivos.forEach((archivo) => {
        formData.append("archivos", archivo);
    });

    try {
        const response = await fetch(`${API_URL}/subir-xml`, {
            method: "POST",
            body: formData,
        });

        if (!response.ok) {
            throw new Error("El servidor rechazó los archivos.");
        }

        return await response.json();
    } catch (error) {
        console.error("Error conectando con el Backend:", error);
        throw error;
    }
};