import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { Song } from "@/types";
import getSongs from "./getSongs";

const getSongsByTitle = async (title: string): Promise<Song[]> => {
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

  if(!title){
    const allSongs = await getSongs();
    return allSongs;
  }

  const {data, error} = await supabase
  .from('songs')
  .select('*')
  .ilike('title', `%${title}%`)
  .order('created_at', {ascending: false});

  if(error){
    console.log(error.message);
    return [];
  }

  console.log(data);
  return (data as any) || [];
};

export default getSongsByTitle;
