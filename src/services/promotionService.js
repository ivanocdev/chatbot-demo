import { supabase } from "../api/client";

const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/**
 * Estatus según la fecha de envío: futura → programada; hoy o antes →
 * activa. Una promoción finalizada se queda así aunque se edite.
 */
export function estatusPromocion(sendDate, estatusActual, hoy = hoyISO()) {
  if (estatusActual === "finalizada") return "finalizada";
  return sendDate > hoy ? "programada" : "activa";
}

export const getPromotions = async () => {
  const { data, error } = await supabase
    .from("promotions")
    .select("*")
    .order("send_date", { ascending: false });

  if (error) throw error;
  return data;
};

export const createPromotion = async (promo) => {
  const { data, error } = await supabase
    .from("promotions")
    .insert([
      {
        title: promo.title,
        message: promo.message,
        image: promo.image || null,
        send_date: promo.send_date,
        status: estatusPromocion(promo.send_date),
        sent_to: 0,
        created_at: new Date().toISOString(),
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updatePromotion = async (id, promo, estatusActual) => {
  const { data, error } = await supabase
    .from("promotions")
    .update({
      title: promo.title,
      message: promo.message,
      image: promo.image || null,
      send_date: promo.send_date,
      status: estatusPromocion(promo.send_date, estatusActual),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deletePromotion = async (id) => {
  const { error } = await supabase.from("promotions").delete().eq("id", id);
  if (error) throw error;
};
