import { getStorageMode } from "./mode";
import { sqliteRepo } from "./sqlite";
import { supabaseRepo } from "./supabase-repo";

export function getRepo() {
  return getStorageMode() === "supabase" ? supabaseRepo : sqliteRepo;
}

export { getStorageMode, isSupabaseConfigured } from "./mode";
export { sqliteRepo } from "./sqlite";
