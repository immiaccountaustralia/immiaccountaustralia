import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

let client: SupabaseClient;

if (supabaseUrl && supabaseAnonKey) {
  client = createClient(supabaseUrl, supabaseAnonKey);
} else {
  const fallbackError = new Error(
    "NEXT_PUBLIC_SUPABASE_URL এবং NEXT_PUBLIC_SUPABASE_ANON_KEY সেট করা নেই। রুট ফোল্ডারে .env.local তৈরি করে npm run dev রিস্টার্ট করুন।"
  );
  const rejectPromise = Promise.resolve({ data: null, error: fallbackError });

  const chainableQuery: any = new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "then") {
          return rejectPromise.then.bind(rejectPromise);
        }
        return () => chainableQuery;
      },
    }
  );

  client = new Proxy({} as SupabaseClient, {
    get(_target, prop) {
      if (prop === "from") {
        return () => chainableQuery;
      }
      if (prop === "auth") {
        return {
          getUser: async () => ({ data: { user: null }, error: null }),
          signInWithPassword: async () => ({ data: null, error: fallbackError }),
          signUp: async () => ({ data: null, error: fallbackError }),
          signOut: async () => ({ error: null }),
        };
      }
      if (prop === "storage") {
        return {
          from: () => ({
            upload: async () => ({ data: null, error: fallbackError }),
            getPublicUrl: () => ({ data: { publicUrl: "" } }),
          }),
        };
      }
      return () => chainableQuery;
    },
  });
}

export const supabase = client;
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);