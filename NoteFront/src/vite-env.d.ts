/// <reference types="vite/client" />
declare module "./prism.js" {
  // Vous pouvez ajouter des types spécifiques ici, si vous en avez besoin
  const Prism: any;
  export default Prism;
}
declare module "react-mermaid2" {
  const Mermaid: any;
  export default Mermaid;
}

interface RowOpenState {
  openRows: { [key: string]: boolean };
  setOpenRows: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>;
}

type TAlertProps = {
  message: string;
  type: "success" | "error" | "warning";
  timeout?: number;
} | null;

type TNote = {
  noteId?: string | null;
  name: string | null;
  type: string | null;
  content: string | null;
  noteIndex?: number | null;
  parentNoteId: string | null;
};

type TList = {
  listId?: number;
  title?: string;
  tasks?: TTask[];
  order?: number;
  noteId?: string;
};
enum EPriorityTask {
  Low = 0,
  Medium = 1,
  High = 2,
}
type TTask = {
  taskId?: number;
  title?: string;
  content?: string;
  priority?: EPriorityTask;
  listId?: number;
};

type TNotesState = {
  notes: TNote[];
};

type TNotesAction = {
  type: string;
  note: TNote;
};

type TNoteContext = {
  notes: TNote[];
  setNotes: (notes: TNote[]) => void;
  noteSelected: TNote | null;
  setNoteSelected: (note: TNote | null) => void;
  updateNote: (note: TNote) => void;
  renewNotes: () => void;
  saveSelectedNote: () => void;
  createNote: () => void;
  createChildNote: (noteId: number) => void;
  deleteNote: () => void;
  isAlert: AlertProps;
  setIsAlert: (isAlert: AlertProps) => void;
  updateNoteIndex: (index: number, draggedNoteId: number) => void;
  updateNoteParent: (parentId: number | null, draggedNoteId: number) => void;
  getParentNotes: () => TNote[];
  setIsSearching: (isSearching: boolean) => void;
  isSearching: boolean;
  updateNoteName: (name: string) => void;
};

type TLanguage = {
  value: string;
  label: string;
};

interface RowOpenState {
  openRows: { [key: string]: boolean };
  setOpenRows: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>;
}

interface RowOpenProviderProps {
  children: React.ReactNode;
}
type UseTransitionStateResult = [boolean, (bool: boolean) => void];
