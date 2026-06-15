// Este archivo es el único que sabe que Python existe.
const API_URL = "http://localhost:8000/api/facturas";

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