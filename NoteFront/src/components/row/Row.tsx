import React from "react";
import { RowOpenContext } from "./RowContext";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store/store";
import "./row.css";
import { notesChild } from "../../store/selectors";
import { setNoteSelected } from "../../store/slice";
import { notesService } from "../../store/actions";
import AddIcon from "@mui/icons-material/Add";
import { Box, IconButton, useTheme } from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";

interface RowProps {
  note?: TNote;
  hovered?: boolean;
  handleDragStart?: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDragOver?: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDragLeave?: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDrop?: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDragEnd?: (e: React.DragEvent<HTMLDivElement>) => void;
}
const Row: React.FC<RowProps> = ({
  note,
  hovered,
  handleDragStart,
  handleDragOver,
  handleDragLeave,
  handleDrop,
}) => {
  const theme = useTheme();
  const rowOpenState = React.useContext(RowOpenContext);
  const { openRows, setOpenRows } = rowOpenState;

  const isOpenned = (note?.noteId && openRows[note.noteId]) || false;

  const dispatch: AppDispatch = useDispatch();
  const noteId = note?.noteId;
  const childNotesSelector = notesChild(noteId ?? "");
  const childNotes: TNote[] =
    useSelector(childNotesSelector) ?? new Array<TNote>();

  if (!rowOpenState) {
    throw new Error("Row must be used within a RowOpenProvider");
  }

  const handleSetNoteSelected = (note: TNote) => {
    dispatch(setNoteSelected(note));
  };

  const handdleOpen = () => {
    if (note?.noteId) setOpenRows({ ...openRows, [note.noteId]: !isOpenned });
  };

  const noteSelected = useSelector(
    (state: RootState) => state.noteSelectedReducer
  );

  // Check if the selected note is a descendant of this note
  const allNotes = useSelector((state: RootState) => state.notesReducer.notes);
  const hasSelectedNoteInside = React.useMemo(() => {
    if (!noteSelected || !note?.noteId || isOpenned) return false;

    const isDescendant = (parentId: string, targetId: string): boolean => {
      const children = allNotes.filter(
        (n: TNote) => n.parentNoteId === parentId
      );
      if (children.some((n: TNote) => n.noteId === targetId)) return true;
      return children.some(
        (child: TNote) => child.noteId && isDescendant(child.noteId, targetId)
      );
    };

    return noteSelected.noteId
      ? isDescendant(note.noteId, noteSelected.noteId)
      : false;
  }, [noteSelected, note?.noteId, allNotes, isOpenned]);

  const iconLanguageNameConvertor = {
    Markdown: "markdown-plain",
    Python: "python-plain",
    JavaScript: "javascript-plain",
    TypeScript: "typescript-plain",
    C: "c",
    Cpp: "cplusplus",
    CSharp: "csharp",
    PHP: "php-plain",
    Ruby: "ruby",
    Go: "go",
    Rust: "rust",
    HTML: "html5-plain",
    JSON: "json-plain",
    SCSS: "sass-plain",
    LESS: "less-plain-wordmark",
    CSS: "css3-plain",
    XML: "xml-plain",
    "C#": "csharp-plain",
    "C++": "cplusplus-plain",
    Java: "java-plain-wordmark",
    VB: "visualbasic-plain",
    R: "r-plain",
    "Objective-C": "objectivec-plain",
  };

  return (
    <Box
      data-note-id={note?.noteId}
      data-note-parent={note?.parentNoteId}
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`containRowGroup`}
    >
      <Box
        className={`row ${
          noteSelected?.noteId == note?.noteId ? "selectedNote" : ""
        } ${hasSelectedNoteInside ? "hasSelectedChild" : ""}`}
        sx={{
          display: "flex",
          alignItems: "center",
          padding: "6px 12px",
          cursor: "pointer",
          transition: "all 0.2s ease-in-out",
          borderRadius: "6px",
          gap: 1,
          ...(noteSelected?.noteId === note?.noteId && {
            backgroundColor: theme.palette.background.paper,
            borderLeft: `3px solid ${theme.palette.secondary.main}`,
          }),
          "&:hover": {
            backgroundColor:
              noteSelected?.noteId === note?.noteId
                ? "rgba(74, 222, 128, 0.2)"
                : "rgba(74, 222, 128, 0.08)",
          },
        }}
      >
        {/* Arrow or dot for expand/collapse */}
        <Box
          sx={{
            width: 16,
            height: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {childNotes.length > 0 ? (
            <ArrowBackIosNewIcon
              titleAccess="Open/Close child"
              onClick={handdleOpen}
              className={
                isOpenned
                  ? "arrowOpenTree arrowBropDown"
                  : "arrowOpenTree arrowBropDownClose"
              }
              sx={{
                fontSize: 10,
                color: theme.palette.text.secondary,
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  color: theme.palette.secondary.main,
                },
              }}
            />
          ) : (
            <Box
              sx={{
                width: 4,
                height: 4,
                borderRadius: "50%",
                backgroundColor: theme.palette.text.secondary,
                opacity: 0.3,
              }}
            />
          )}
        </Box>

        {/* Language icon */}
        {note?.type && (
          <i
            className={`devicon-${
              iconLanguageNameConvertor[
                note?.type as keyof typeof iconLanguageNameConvertor
              ]
            } iconLanguage`}
            style={{
              fontSize: 14,
              color:
                noteSelected?.noteId === note?.noteId
                  ? theme.palette.secondary.main
                  : theme.palette.text.secondary,
              transition: "color 0.2s ease-in-out",
            }}
          />
        )}

        {/* Note name */}
        <Box
          onClick={() => handleSetNoteSelected(note!)}
          sx={{
            flex: 1,
            fontSize: "0.875rem",
            fontWeight: noteSelected?.noteId === note?.noteId ? 600 : 400,
            color:
              noteSelected?.noteId === note?.noteId
                ? theme.palette.text.primary
                : theme.palette.text.secondary,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            transition: "all 0.2s ease-in-out",
          }}
        >
          {note?.name}
        </Box>

        {/* Add child button */}
        <IconButton
          size="small"
          onClick={() => {
            dispatch(notesService.addNote(note?.noteId ?? undefined));
          }}
          title="Add child"
          sx={{
            padding: 0,
            width: 20,
            height: 20,
            opacity: 0.6,
            color: theme.palette.text.secondary,
            transition: "all 0.2s ease-in-out",
            "&:hover": {
              opacity: 1,
              color: theme.palette.secondary.main,
              backgroundColor: "rgba(74, 222, 128, 0.1)",
              transform: "rotate(90deg)",
            },
          }}
        >
          <AddIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>
      {isOpenned
        ? childNotes.length > 0
          ? [...childNotes].map((note: any) => {
              return (
                <div className="row__child" key={note.noteId + "main"}>
                  <div
                    style={{
                      width: theme.custom?.margin.sm + "px",
                    }}
                    className={`row__child_separator ${
                      hovered ? "visible" : ""
                    }`}
                  ></div>

                  <Row
                    handleDragStart={handleDragStart}
                    handleDragOver={handleDragOver}
                    handleDragLeave={handleDragLeave}
                    handleDrop={handleDrop}
                    note={note}
                    hovered={hovered}
                  />
                </div>
              );
            })
          : null
        : null}
    </Box>
  );
};

export default Row;
