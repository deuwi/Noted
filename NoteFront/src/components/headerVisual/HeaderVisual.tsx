import React, { useEffect } from "react";
import "./headerVisual.css";
import DropSelect from "../dropSelect/DropSelect";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store/store";
import { setNoteSelected } from "../../store/slice";
import { notesService } from "../../store/actions";
import ArrowLeftIcon from "@mui/icons-material/ArrowLeft";
import { Box, TextField, useTheme } from "@mui/material";
import DeleteButtonDialogs from "./DeleteButtonDialogs/DeleteButtonDialogs";
import ViewModeToggle from "../layout/ViewModeToggle";
import { useViewMode } from "../layout/ViewModeContext";

const HeaderVisual = () => {
  const theme = useTheme();
  const dispatch: AppDispatch = useDispatch();
  const { viewMode, setViewMode } = useViewMode();
  const [editTitle, setEditTitle] = React.useState(false);
  const [lifeline, setLifeline] = React.useState<string>("");
  const noteSelected = useSelector(
    (state: RootState) => state.noteSelectedReducer
  );
  const [inputTitleValue, setInputTitleValue] = React.useState(
    noteSelected?.name
  );
  const inputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (noteSelected) setInputTitleValue(noteSelected!.name);
    if (noteSelected && noteSelected.parentNoteId) {
      generateLifeline(noteSelected.parentNoteId);
    } else {
      setLifeline("");
    }
  }, [noteSelected]);

  useEffect(() => {
    if (noteSelected) setInputTitleValue(noteSelected!.name);
    inputRef.current?.focus();
  }, [editTitle]);

  const handleChangeTitle = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (noteSelected!.name != e.target.value) {
      setInputTitleValue(e.target.value);
    }
  };

  const handleExitEditTitle = () => {
    const updatedNote = {
      ...noteSelected,
      name: inputTitleValue ?? "",
    } as TNote;
    setEditTitle(false);

    if (inputTitleValue != "") {
      dispatch(setNoteSelected(updatedNote));
      dispatch(notesService.updateNote(updatedNote));
      setInputTitleValue(noteSelected!.name);
    }
  };

  if (noteSelected == null) return null;
  let lifelineTmp = "";
  const generateLifeline = async (parentNoteId: string) => {
    if (parentNoteId) {
      const parent = await notesService.getNoteById(parentNoteId);
      console.log("parent!.name", parent!.name, parent!.parentNoteId);
      lifelineTmp = parent!.name + "/" + lifelineTmp;
      if (parent && parent!.parentNoteId) {
        generateLifeline(parent.parentNoteId);
      } else {
        setLifeline(lifelineTmp);
      }
    }
  };
  const lifelineArray = lifeline
    .split("/")
    .filter((part) => part.trim() !== "");
  const reversedArray = [...lifelineArray].reverse();
  const lifelineFomed = reversedArray.map((part, index, array) => {
    return (
      <React.Fragment key={index}>
        <span
          className="note_name"
          style={{
            animation: `fadeInSlide 0.2s ease-out ${index * 0.1}s both`,
          }}
        >
          {part.trim()}
        </span>
        {index < array.length - 1 && (
          <span
            className="separator"
            style={{
              animation: `fadeInSlide 0.2s ease-out ${index * 0.1}s both`,
            }}
          >
            {<ArrowLeftIcon />}
          </span>
        )}
      </React.Fragment>
    );
  });
  return (
    <Box className="header-visual">
      <div className="lifelineInputName">
        <TextField
          size="small"
          color="secondary"
          style={{
            maxWidth: lifelineArray.length > 0 ? "50%" : "100%",
          }}
          sx={{
            "& .MuiInputBase-input": {
              color: theme.palette.text.primary,
            },
            "& .MuiOutlinedInput-root": {
              "& fieldset": {
                borderColor: theme.palette.divider,
              },
              "&:hover fieldset": {
                borderColor: theme.palette.secondary.main,
              },
              "&.Mui-focused fieldset": {
                borderColor: theme.palette.secondary.main,
              },
            },
          }}
          ref={inputRef}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleExitEditTitle();
            }
          }}
          onFocus={() => inputRef.current!.click()}
          onBlur={handleExitEditTitle}
          onChange={handleChangeTitle}
          value={inputTitleValue ?? ""}
        />

        {lifelineArray.length > 0 && (
          <>
            <span
              className="separator"
              style={{
                animation: `fadeInSlide 0.3s ease-out 0s both`,
                flexShrink: 0,
                opacity: 0.5,
              }}
            >
              {<ArrowLeftIcon />}
            </span>
            <div
              className="truncate-text"
              style={{ maxWidth: "50%", flexShrink: 1, opacity: 0.7 }}
            >
              {lifelineFomed}
            </div>
          </>
        )}
      </div>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {noteSelected.type === "Markdown" && (
          <ViewModeToggle mode={viewMode} onChange={setViewMode} />
        )}
        <DropSelect />
        <DeleteButtonDialogs
          labelToDelete={noteSelected.name ?? ""}
          onClick={() => {
            noteSelected.noteId
              ? dispatch(notesService.deleteNoteById(noteSelected.noteId))
              : null;
          }}
        />
      </Box>
    </Box>
  );
};
export default HeaderVisual;
