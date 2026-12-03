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
