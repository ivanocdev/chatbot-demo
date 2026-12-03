import { describe, it, expect } from "vitest";
import { getRecentSales, getSalesStats } from "./salesService";
import { getCustomers } from "./customerService";
import { getUsers, getChatHistory } from "./chatService";
import { sendMessage, setUserBlocked } from "./botApi";

describe("sales", () => {
  it("formats recent sales for the dashboard", async () => {
    const sales = await getRecentSales(3);
    expect(sales).toHaveLength(3);
    expect(sales[0].id).toMatch(/^TKT-\d{3}$/);
    expect(sales[0].amount).toMatch(/^\$\d{1,3}(,\d{3})*\.\d{2}$/);
    expect(["completado", "pendiente"]).toContain(sales[0].status);
  });

  it("leaves the ticket empty when the bot did not generate one", async () => {
    const sales = await getRecentSales(10);
    expect(sales.every((s) => s.ticket === null || typeof s.ticket === "string")).toBe(true);
    expect(sales.some((s) => s.ticket === null)).toBe(true);
  });

  it("returns totals for the stat cards", async () => {
    const stats = await getSalesStats();
    expect(stats).toBeTruthy();
  });
});

describe("customers", () => {
  it("does not list panel admins as customers", async () => {
    const customers = await getCustomers();
    expect(customers.length).toBeGreaterThan(0);
    expect(customers.every((c) => !c.id_auth)).toBe(true);
  });
});

describe("chats", () => {
  it("only lists users that have a conversation", async () => {
    const users = await getUsers();
    expect(users.every((u) => u.chat_history.length > 0)).toBe(true);
  });

  it("sends a message from the panel and gets the simulated reply", async () => {
    const [user] = await getUsers();
    const before = (await getChatHistory(user.id)).length;

    await sendMessage(user.phone, "Tu pedido va en camino 🚚");
    // The demo customer answers ~2.5 s later.
    await new Promise((r) => setTimeout(r, 3200));

    const history = await getChatHistory(user.id);
    expect(history.length).toBe(before + 2);
    expect(history.at(-2)).toMatchObject({ direction: "outgoing", message: "Tu pedido va en camino 🚚" });
    expect(history.at(-1).direction).toBe("incoming");
  }, 10000);

  it("blocks and unblocks a customer", async () => {
    const [user] = await getUsers();
    await setUserBlocked(user.id, true);
    expect((await getUsers()).find((u) => u.id === user.id).metadata.blocked).toBe(true);
    await setUserBlocked(user.id, false);
    expect((await getUsers()).find((u) => u.id === user.id).metadata.blocked).toBe(false);
  });
});
