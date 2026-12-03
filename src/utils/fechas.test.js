import { describe, it, expect } from "vitest";
import { parseFechaLocal } from "./fechas";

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
