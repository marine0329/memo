import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/** 브라우저에서 쓰는 Supabase 클라이언트. 환경 변수가 없으면 오류를 던진다. */
export function getSupabase(): SupabaseClient {
  if (client) return client;
  // NEXT_PUBLIC_ 값은 빌드할 때 코드에 박히기 때문에 이름을 그대로 적어야 한다
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // 예전 이름(ANON_KEY)으로 넣어 둔 경우에도 동작하게 둘 다 읽는다
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(".env.local에 NEXT_PUBLIC_SUPABASE_URL과 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY가 필요해요.");
  }
  // 로그인이 없어서 세션은 저장하지 않는다
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}
