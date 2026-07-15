import { create } from "zustand";

export interface DraggedStore {
  dragged: string | undefined;
  setDragged: (dragged: string | undefined) => void;
}

export const useDraggedStore = create<DraggedStore>((set) => ({
  dragged: undefined,
  setDragged: (dragged) => set({ dragged }),
}));
