"use client"
import MediaItem from "@/app/components/MediaItem";
import SongItem from "@/app/components/SongItem";
import { Song } from "@/types";

interface SearchContentProps {
    songs: Song[];
}
const SearchContent = ({songs}: SearchContentProps) => {

    if(songs.length === 0){
        console.log("yes")
        return (
            <div className="flex flex-col gap-y-2 w-full px-6 text-neutral-400">
                No songs found.
            </div>
        )
    }

    return (
        <div className="
            flex
            flex-col
            gap-y-2
            w-full
            px-6
            text-neutral-400
        ">
            {songs.map((song) => (
                <div key={song.id}
                className="flex items-center gap-x-4 w-full"
                >
                <div className="flex-1">
                    <MediaItem data={song} onClick={() => {}}/>
                </div>
                {/* TODO: add like button here */}
                </div>
            ))}
        </div>
    )

}

export default SearchContent