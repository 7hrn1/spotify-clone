import { useState, useEffect, useMemo } from "react";
import { Song } from "@/types";
import { useSupabase } from "@/providers/SupabaseProvider";
import toast from "react-hot-toast";

const useGetSongById = (id?: number) => {
    const [isLoading, setIsLoading] = useState(false);
    const [song, setSong] = useState<Song | undefined>(undefined);
    const supabaseClient = useSupabase();

    useEffect(() => {
        if (!id) return;
        setIsLoading(true);
        const fetchSong = async () => {
            const { data, error } = await supabaseClient.supabase
            .from('songs')
            .select('*')
            .eq('id', id)
            .single();

            if (error) {
                setIsLoading(false);
                return toast.error(error.message);
            }
            setSong(data as Song)
            setIsLoading(false);
        }
        fetchSong();
    }, [id, supabaseClient]);

    return useMemo(() => ({ song, isLoading }), [song, isLoading]);
}

export default useGetSongById;
