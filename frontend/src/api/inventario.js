/**
 * Capa de comunicación con el backend para el módulo de Inventario.
 * Centraliza todas las llamadas fetch relacionadas con inventario
 * para que los componentes de React no conozcan las URLs directamente.
 */
import { API_BASE_URL } from "./config";

/**
 * Obtiene el inventario completo desde la base de datos.
 * @returns {Promise<Object[]>} Lista de productos con sus atributos.
 */
export const obtenerInventario = async () => {
  const respuesta = await fetch(`${API_BASE_URL}/inventario/`);
  const json = await respuesta.json();

  if (json.status === "success") {
    return json.data;
  }
  throw new Error("Error al obtener el inventario");
};

/**
 * Actualiza un solo campo de un registro de inventario (autoguardado silencioso).
 * @param {number} idInventario - ID del registro en la tabla inventario.
 * @param {string} campo - Nombre del campo a actualizar (ej: 'precio_venta').
 * @param {*} valor - Nuevo valor del campo.
 */
export const actualizarCampo = async (idInventario, campo, valor) => {
  await fetch(`${API_BASE_URL}/inventario/actualizar`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id_inventario: idInventario,
      campo: campo,
      valor: valor,
    }),
  });
};

/**
 * Guarda de golpe todos los cambios del panel lateral (nombre, precios, variantes, etc.).
 * @param {Object} datos - Objeto con todos los campos del formulario.
 * @returns {Promise<Object>} Respuesta del servidor con status y message.
 */
export const guardarInventarioCompleto = async (datos) => {
  const respuesta = await fetch(
    `${API_BASE_URL}/inventario/actualizar_completo`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    }
  );
  return respuesta.json();
};
