/**
 * Single data client for the panel.
 *
 * With Supabase credentials it talks to the real project (the same database
 * the WhatsApp bot writes to). Without them it runs on an in-memory demo
 * database with fictional customers and conversations, so the panel can be
 * explored without a backend.
 */
import { createClient } from "@supabase/supabase-js";
import { createDemoClient } from "../demo/demo-db";
import { seed } from "../demo/seed";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isDemo = !(url && anonKey);

export const supabase = isDemo
  ? createDemoClient({
      seed,
      storageKey: "pedibot-demo-v1",
      // Column defaults that the real database sets on insert.
      defaults: {
        stock_entries: () => ({ fecha_entrada: new Date().toISOString().split("T")[0] }),
        users: () => ({ metadata: {}, last_seen_at: new Date().toISOString() }),
      },
      // Demo files (sample ticket) are served from /public/<bucket>/
      fileUrl: (bucket, path) => `/${bucket}/${path}`,
    })
  : createClient(url, anonKey);
