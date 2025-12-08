import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { Song } from "@/types";

const getLikedSongs = async (): Promise<Song[]> => {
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

  const {data: {session}} = await supabase.auth.getSession();

  const {data, error} = await supabase
  .from('liked_songs')
  .select('*, songs(*)')
  .eq('user_id', session?.user?.id)
  .order('created_at', {ascending: false});

  if(error){
    console.log(error.message);
    return [];
  }

  if(!data){
    return [];
  }

  return data.map((item) => ({
    ...item.songs
  }));
};

export default getLikedSongs;
