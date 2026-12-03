import { supabase } from "../api/client";

const STATUS_LABELS = {
  confirmed: "completado",
  pending: "pendiente",
  cart: "en carrito",
  cancelled: "cancelado",
};

export const getSalesStats = async () => {
  // Total de ventas
  const { data: sales, error: salesError } = await supabase
    .from("sales")
    .select("total_cents, created_at");

  if (salesError) throw salesError;

  // Total de conversaciones activas (usuarios con last_seen_at reciente)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { count: activeChats, error: chatsError } = await supabase
    .from("users")
    .select("*, chat_history(*)", { count: "exact", head: true })
    .not("chat_history", "is", null)
    .gte("last_seen_at", thirtyDaysAgo.toISOString());

  if (chatsError) throw chatsError;

  // Promociones: activas y programadas (antes era un 4 fijo)
  let activePromotions = 0;
  let scheduledPromotions = 0;
  const { data: promos, error: promosError } = await supabase
    .from("promotions")
    .select("status");
  if (!promosError && promos) {
    activePromotions = promos.filter((p) => p.status === "activa").length;
    scheduledPromotions = promos.filter((p) => p.status === "programada").length;
  }

  // Calcular total en pesos
  const totalSales =
    sales.reduce((sum, sale) => sum + sale.total_cents, 0) / 100;

  return {
    totalSales: Math.round(totalSales),
    activeChats: activeChats || 0,
    activePromotions,
    scheduledPromotions,
    salesCount: sales.length,
  };
};

export const getRecentSales = async (limit = 5) => {
  const { data, error } = await supabase
    .from("sales")
    .select(
      `
      id,
      total_cents,
      status,
      created_at,
      ticket_url,
      users:user_id (
        name,
        phone
      )
    `
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return data.map((sale) => ({
    id: `TKT-${String(sale.id).padStart(3, "0")}`,
    customer: sale.users?.name || "Usuario sin nombre",
    ticket: sale.ticket_url || null,
    amount: (sale.total_cents / 100).toLocaleString("es-MX", {
      style: "currency",
      currency: "MXN",
    }),
    status: STATUS_LABELS[sale.status] ?? sale.status,
    date: new Date(sale.created_at).toLocaleDateString("es-MX", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  }));
};
