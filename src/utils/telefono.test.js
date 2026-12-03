import { describe, it, expect } from "vitest";
import { formatTelefono } from "./telefono";

describe("formatTelefono", () => {
  it("formatea números mexicanos de WhatsApp", () => {
    expect(formatTelefono("5217771234501")).toBe("+52 777 123 4501");
  });

  it("deja otros números como vienen", () => {
    expect(formatTelefono("+14155550100")).toBe("+14155550100");
  });

  it("muestra un guion si no hay número", () => {
    expect(formatTelefono(null)).toBe("—");
  });
});
