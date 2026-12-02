import { supabase } from "../api/client";

// Conversations: WhatsApp customers and their message history.

export const getUsers = async () => {
  const { data, error } = await supabase
    .from("users")
    .select("*, chat_history(*)")
    .not("chat_history", "is", null)
    .order("last_seen_at", { ascending: false });

  if (error) throw error;
  return data;
};

export const getChatHistory = async (userId) => {
  const { data, error } = await supabase
    .from("chat_history")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
};

export const getUser = async (userId) => {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw error;
  return data;
};

export const subscribeToMessages = (userId, callback) => {
  return supabase
    .channel(`chat:${userId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "chat_history",
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};

export const subscribeToUsers = (callback) => {
  return supabase
    .channel("users")
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "users",
      },
      callback
    )
    .subscribe();
};
