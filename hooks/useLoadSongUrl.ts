import { Song } from "@/types";
import { useSupabase } from "@/providers/SupabaseProvider";

const useLoadSongUrl = (song: Song) => {
    const supabaseClient = useSupabase().supabase;

    if(!song || !song.song_path){
        return '';
    }

    const {data: songData} =
    supabaseClient
    .storage
    .from('songs')
    .getPublicUrl(song.song_path);

    return songData.publicUrl;
}

export default useLoadSongUrl;