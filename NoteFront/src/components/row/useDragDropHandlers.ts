import { useDispatch } from "react-redux";
import { notesService } from "../../store/actions";
import { AppDispatch } from "../../store/store";
import { useDraggedStore } from "./DraggedStore";

export function useDragDropHandlers(notes: TNote[]) {
  const heightRow = 40;
  let noteTargetId: string | undefined = undefined;
  let dropPosition: "top" | "bottom" | "center" = "center";
  const dispatch: AppDispatch = useDispatch();
  const setDragged = useDraggedStore((state) => state.setDragged);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const draggedNoteId = e.currentTarget.dataset.noteId;
    const draggedNoteParentId = e.currentTarget.dataset.noteParent;
    e.dataTransfer.setData(
      "text/plain",
      JSON.stringify({ draggedNoteId, draggedNoteParentId })
    );
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    noteTargetId = e.currentTarget.dataset.noteId;
    setDragged(noteTargetId);
    const boundingRect = e.currentTarget.getBoundingClientRect();
    const offset = e.clientY - boundingRect.top;
    if (Math.round(offset) < heightRow / 4) {
      e.currentTarget.classList.add("drop-line-top");
      e.currentTarget.classList.remove("drop-line-bottom");
      e.currentTarget.classList.remove("drop-target");
      dropPosition = "top";
    } else if (Math.round(offset) > heightRow - heightRow / 4) {
      e.currentTarget.classList.add("drop-line-bottom");
      e.currentTarget.classList.remove("drop-line-top");
      e.currentTarget.classList.remove("drop-target");
      dropPosition = "bottom";
    } else {
      e.currentTarget.classList.remove("drop-line-top", "drop-line-bottom");
      e.currentTarget.classList.add("drop-target");
      dropPosition = "center";
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.classList.remove(
      "drop-target",
      "drop-line-top",
      "drop-line-bottom"
    );
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const { draggedNoteId } = JSON.parse(e.dataTransfer.getData("text/plain"));
    setDragged(undefined);

    // Utilisez `noteTargetId` conservé dans l'état si `e.currentTarget.dataset.noteId` est indéfini
    const targetId = noteTargetId || e.currentTarget.dataset.noteId;

    const draggedNote = notes.find((note) => note.noteId === draggedNoteId);
    const targetNote = notes.find((note) => note.noteId === targetId);

    if (draggedNote && draggedNote.noteId !== targetId) {
      let updatedNote: TNote;

      if (dropPosition === "center") {
        // Drop au centre : devient enfant de la note cible
        updatedNote = { ...draggedNote, parentNoteId: targetId || null };
      } else {
        // Drop en haut ou en bas : devient sibling de la note cible (même parent)
        updatedNote = {
          ...draggedNote,
          parentNoteId: targetNote?.parentNoteId || null,
        };
      }

      if (updatedNote) dispatch(notesService.updateNote(updatedNote as TNote));
    }

    handleDragEnd(e);
  };

  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const dropTargets = document.querySelectorAll(
      ".drop-target, .drop-line-top, .drop-line-bottom"
    );
    dropTargets.forEach((element) => {
      element.classList.remove(
        "drop-target",
        "drop-line-top",
        "drop-line-bottom"
      );
    });
  };

  return {
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
  };
}
