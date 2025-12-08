import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { Song } from "@/types";

const getSongsByUserId = async (): Promise<Song[]> => {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  );

  const {data: sessionData, error:sessionError} = await supabase.auth.getUser();

  if(sessionError){
    console.log(sessionError.message);
    return [];
  }

  const {data, error} = await supabase
  .from('songs')
  .select('*')
  .eq('user_id', sessionData.user?.id)
  .order('created_at', {ascending: false});

  if(error){
    console.log(error.message);
    return [];
  }

  return (data as any) || [];
};

export default getSongsByUserId;
