import { useEffect, useState, useRef } from "react";
import Row from "../row/Row";
import "./tree.css";
import React from "react";
import { RowOpenContext } from "../row/RowContext";
import type { AppDispatch, RootState } from "../../store/store";
import { useAppSelector } from "../../app/hooks";
import { useDispatch } from "react-redux";
import {
  notesFiltredRedux,
  notesSelector,
  parentNotesRedux,
} from "../../store/selectors";
import { notesService } from "../../store/actions";
import TreeHeader from "./TreeHeader";
import { useDragDropHandlers } from "../row/useDragDropHandlers";
import { useTheme, Fade, Box, Typography } from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";

const TreeStructure = () => {
  const theme = useTheme();
  const dispatch: AppDispatch = useDispatch();
  const { closeAllRows } = React.useContext(RowOpenContext);
  const notes = useAppSelector(notesSelector);
  const [notesVisible, setNotesVisible] = useState<TNote[]>([]);
  const parentNotes = useAppSelector(parentNotesRedux);
  const [search, setSearch] = useState<string>("");
  const notesFiltre = useAppSelector(notesFiltredRedux(search));
  const [hovered, setHovered] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const treeRef = useRef<HTMLDivElement>(null);

  const { handleDragStart, handleDragOver, handleDragLeave, handleDrop } =
    useDragDropHandlers(notes);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  useEffect(() => {
    const div = treeRef.current as HTMLDivElement;
    div.addEventListener("mouseenter", () => {
      setHovered(true);
    });
    div.addEventListener("mouseleave", () => {
      setHovered(false);
    });
  }, [treeRef.current]);

  useEffect(() => {
    setIsLoading(true);
    dispatch(notesService.fetchNotes()).finally(() => {
      setIsLoading(false);
    });
  }, [dispatch]);

  useEffect(() => {
    if (!isSearching) {
      setNotesVisible(parentNotes);
    } else {
      closeAllRows();
      setNotesVisible(notesFiltre);
    }
    console.log("isSearching", isSearching);
  }, [isSearching, notes, search]);

  useEffect(() => {
    const div = scrollRef.current as HTMLDivElement;
    const handleScrollEvent = () => handleScroll(div);

    if (div) {
      div.addEventListener("scroll", handleScrollEvent);
    }

    return () => {
      if (div) {
        div.removeEventListener("scroll", handleScrollEvent);
      }
    };
  }, [scrollRef.current]);

  const handleScroll = (div: HTMLDivElement) => {
    if (div.scrollTop > 0) {
      div.classList.add("has-content-above");
    } else {
      div.classList.remove("has-content-above");
    }

    if (div.scrollHeight - div.scrollTop > div.clientHeight) {
      div.classList.add("has-content-below");
    } else {
      div.classList.remove("has-content-below");
    }
  };

  return (
    <Box
      className="container__tree-structure"
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        borderRight: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Box
        ref={treeRef}
        className="tree-structure"
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          width: "100%",
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {/* Header avec titre "Notes" et TreeHeader */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            borderBottom: `1px solid ${theme.palette.divider}`,
            paddingX: theme.spacing(2),
            paddingTop: theme.spacing(2),
            paddingBottom: theme.spacing(1.5),
          }}
        >
          {/* Ligne avec "Notes" et les boutons */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: isSearching ? theme.spacing(1.5) : 0,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                fontSize: "1.125rem",
                color: theme.palette.text.primary,
                fontFamily: "'Inter', sans-serif",
              }}
            >
              Notes
            </Typography>

            {/* Boutons de TreeHeader */}
            <TreeHeader
              closeAllRows={closeAllRows}
              search={search}
              setSearch={setSearch}
              isSearching={isSearching}
              setIsSearching={setIsSearching}
              addHandler={() => {
                dispatch(notesService.addNote());
              }}
            />
          </Box>

          {/* Input de recherche en pleine largeur */}
          {isSearching && (
            <Fade in={isSearching} timeout={300}>
              <Box sx={{ width: "100%" }}>
                <Box
                  component="input"
                  autoFocus
                  value={search}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setSearch(e.target.value);
                  }}
                  placeholder="Search note"
                  sx={{
                    width: "100%",
                    padding: "8px 12px",
                    backgroundColor: theme.palette.background.default,
                    color: theme.palette.text.primary,
                    border: `1px solid rgba(74, 222, 128, 0.2)`,
                    borderRadius: `${theme.custom?.borderRadius.medium || 8}px`,
                    fontSize: "0.875rem",
                    outline: "none",
                    transition: "all 0.2s ease-in-out",
                    fontFamily: "'Inter', sans-serif",
                    boxSizing: "border-box",
                    "&:hover": {
                      borderColor: "rgba(74, 222, 128, 0.4)",
                    },
                    "&:focus": {
                      borderColor: theme.palette.secondary.main,
                      boxShadow: `0 0 0 2px rgba(74, 222, 128, 0.1)`,
                    },
                    "&::placeholder": {
                      color: theme.palette.text.secondary,
                      opacity: 0.6,
                    },
                  }}
                />
              </Box>
            </Fade>
          )}
        </Box>

        {/* Liste des notes */}
        <Box
          ref={scrollRef}
          className="containeNotes"
          sx={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            width: "100%",
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": {
              display: "none",
            },
          }}
        >
          {isLoading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%",
                color: theme.palette.text.secondary,
                flexDirection: "column",
                gap: 2,
              }}
            >
              <div className="loader-spinner"></div>
              <Typography variant="body2">Chargement des notes...</Typography>
            </Box>
          ) : notesVisible.length > 0 ? (
            notesVisible.map((note: TNote, index: number) => {
              if (note.name && note.noteId)
                return (
                  <Fade
                    in={!isLoading}
                    timeout={300}
                    style={{
                      transitionDelay: `${index * 30}ms`,
                    }}
                    key={note.name + note.noteId}
                  >
                    <Box>
                      <Row
                        note={note}
                        hovered={hovered}
                        handleDragStart={handleDragStart}
                        handleDragOver={handleDragOver}
                        handleDragLeave={handleDragLeave}
                        handleDrop={handleDrop}
                      />
                    </Box>
                  </Fade>
                );
              return null;
            })
          ) : (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%",
                color: theme.palette.text.secondary,
              }}
            >
              <Typography variant="body2">Pas de notes...</Typography>
            </Box>
          )}
        </Box>

        {/* Bouton "New Note" en bas */}
        <Box
          sx={{
            padding: theme.spacing(2),
            borderTop: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Box
            onClick={() => {
              dispatch(notesService.addNote());
            }}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              padding: theme.spacing(1),
              cursor: "pointer",
              borderRadius: 1,
              transition: "all 0.2s ease-in-out",
              color: theme.palette.text.secondary,
              "&:hover": {
                backgroundColor: "rgba(74, 222, 128, 0.1)",
                color: theme.palette.secondary.main,
                transform: "translateX(2px)",
              },
            }}
          >
            <AddIcon sx={{ fontSize: 18 }} />
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                fontSize: "0.875rem",
              }}
            >
              New Note
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
export default TreeStructure;
