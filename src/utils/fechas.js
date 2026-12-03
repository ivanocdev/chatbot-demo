/**
 * Convierte el valor de un <input type="date"> ("2026-12-20") en una fecha
 * local. `new Date("2026-12-20")` lo interpreta como medianoche UTC y en
 * México se muestra como el día anterior.
 */
export function parseFechaLocal(valor) {
  if (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const [anio, mes, dia] = valor.split("-").map(Number);
    return new Date(anio, mes - 1, dia);
  }
  return new Date(valor);
}

const mismoDia = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/**
 * Hora corta para la lista de conversaciones, como en WhatsApp:
 * "20:49" hoy, "Ayer", el día de la semana si fue esta semana y
 * "28/11/26" si es más antiguo.
 */
export function formatoHoraChat(valor, ahora = new Date()) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "";

  if (mismoDia(fecha, ahora)) {
    return fecha.toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }

  const ayer = new Date(ahora);
  ayer.setDate(ahora.getDate() - 1);
  if (mismoDia(fecha, ayer)) return "Ayer";

  const haceUnaSemana = new Date(ahora);
  haceUnaSemana.setDate(ahora.getDate() - 6);
  haceUnaSemana.setHours(0, 0, 0, 0);
  if (fecha >= haceUnaSemana) {
    return fecha.toLocaleDateString("es-MX", { weekday: "long" });
  }

  return fecha.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}
