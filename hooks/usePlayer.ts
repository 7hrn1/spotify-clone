import { create } from "zustand";

interface PlayerStore {
    ids: number[];
    activeId?: number | null;
    setId: (id: number) => void;
    setIds: (ids: number[]) => void;
    reset: () => void;
}

const usePlayer = create<PlayerStore>((set) => ({
    ids: [],
    activeId: undefined,
    setId: (id: number) => set({activeId: id}),
    setIds: (ids: number[]) => set({ids: ids}),
    reset: () => set({ids: [], activeId: undefined})
}))

export default usePlayer;