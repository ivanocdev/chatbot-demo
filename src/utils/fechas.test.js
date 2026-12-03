import { describe, it, expect } from "vitest";
import { parseFechaLocal, formatoHoraChat } from "./fechas";

describe("parseFechaLocal", () => {
  it("mantiene el día de un valor de input date", () => {
    const fecha = parseFechaLocal("2026-12-20");
    expect(fecha.getFullYear()).toBe(2026);
    expect(fecha.getMonth()).toBe(11);
    expect(fecha.getDate()).toBe(20);
  });

  it("respeta fechas con hora (ISO completo)", () => {
    const iso = "2026-10-22T15:30:00.000Z";
    expect(parseFechaLocal(iso).getTime()).toBe(new Date(iso).getTime());
  });
});

describe("formatoHoraChat", () => {
  const ahora = new Date(2026, 11, 2, 22, 30); // miércoles 2 dic 2026

  it("muestra la hora si es de hoy", () => {
    expect(formatoHoraChat(new Date(2026, 11, 2, 8, 5), ahora)).toBe("08:05");
  });

  it("muestra Ayer para el día anterior", () => {
    expect(formatoHoraChat(new Date(2026, 11, 1, 23, 59), ahora)).toBe("Ayer");
  });

  it("muestra el día de la semana dentro de la última semana", () => {
    expect(formatoHoraChat(new Date(2026, 10, 28, 12, 0), ahora)).toBe("sábado");
  });

  it("muestra la fecha corta si es más antiguo", () => {
    expect(formatoHoraChat(new Date(2026, 10, 20, 12, 0), ahora)).toBe("20/11/26");
  });
});
