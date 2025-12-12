import { Song } from "@/types";
import { useSupabase } from "@/providers/SupabaseProvider";

const useLoadImage = (song: Song) => {
    const supabaseClient = useSupabase().supabase;

    if(!song || !song.image_path) {
        return null;
    }

    const {data: imageData} = supabaseClient
    .storage
    .from('images')
    .getPublicUrl(song.image_path);

    return imageData.publicUrl;
}

export default useLoadImage;