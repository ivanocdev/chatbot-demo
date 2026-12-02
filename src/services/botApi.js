import { supabase, isDemo } from "../api/client";

/**
 * Actions that go through the bot server (it owns the WhatsApp connection).
 *
 * In demo mode there is no bot server, so we write straight to the demo
 * database and simulate the customer's side of the conversation.
 */
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function post(path, body) {
  // The bot server only accepts requests from signed-in panel users.
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(session?.access_token && { Authorization: `Bearer ${session.access_token}` }),
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Error ${response.status}`);
  return data;
}

const DEMO_REPLIES = [
  "¡Gracias! 🙌",
  "Perfecto, quedo atento.",
  "Va, muchas gracias 👍",
  "Ok, ¿a qué hora llegan?",
];

async function demoSendMessage(phone, message) {
  const { data: user } = await supabase.from("users").select("id").eq("phone", phone).single();
  if (!user) throw new Error("Cliente no encontrado");

  await supabase.from("chat_history").insert({ user_id: user.id, direction: "outgoing", message });

  // The customer "answers" a few seconds later so the live chat can be seen working.
  setTimeout(async () => {
    const reply = DEMO_REPLIES[Math.floor(Math.random() * DEMO_REPLIES.length)];
    await supabase.from("chat_history").insert({ user_id: user.id, direction: "incoming", message: reply });
    await supabase.from("users").update({ last_seen_at: new Date().toISOString() }).eq("id", user.id);
  }, 2500);

  return { success: true };
}

async function demoSetBlocked(userId, blocked) {
  const { data: user } = await supabase.from("users").select("metadata").eq("id", userId).single();
  await supabase
    .from("users")
    .update({ metadata: { ...(user?.metadata || {}), blocked } })
    .eq("id", userId);
  return { message: blocked ? "El usuario ya no podrá escribir al bot" : "El usuario puede volver a escribir" };
}

export const sendMessage = (phone, message) =>
  isDemo || !API_URL ? demoSendMessage(phone, message) : post("/api/send-message", { phone, message });

export const setUserBlocked = (userId, blocked) =>
  isDemo || !API_URL ? demoSetBlocked(userId, blocked) : post(`/api/user/${userId}/block`, { blocked });
