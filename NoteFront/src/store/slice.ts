import { createSlice } from "@reduxjs/toolkit";
import { notesService } from "./actions";

interface NotesState {
  notes: TNote[];
  history: TNote[][];
  future: TNote[][];
}

const initialState: NotesState = { notes: [], history: [], future: [] };

const notesSlice = createSlice({
  name: "notes",
  initialState,
  reducers: {
    undo: (state) => {
      if (state.history.length > 0) {
        state.future.push([...state.notes]);
        state.notes = state.history.pop() as TNote[];
      }
    },
    redo: (state) => {
      if (state.future.length > 0) {
        state.history.push([...state.notes]);
        state.notes = state.future.pop() as TNote[];
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(notesService.fetchNotes.fulfilled, (state, action) => {
        state.notes = action.payload || [];
      })
      .addCase(notesService.addNote.fulfilled, (state, action) => {
        state.notes.push(action.payload);
      })
      .addCase(notesService.updateNote.fulfilled, (state, action) => {
        const noteIndex = state.notes.findIndex(
          (note) => note.noteId === action.payload.noteId
        );
        if (noteIndex !== -1) {
          state.history.push([...state.notes]);
          state.notes[noteIndex] = action.payload;
          // Réinitialisez l'avenir chaque fois que nous faisons une nouvelle action
          state.future = [];
        }
      })
      .addCase(notesService.deleteNoteById.fulfilled, (state, action) => {
        const noteIndex = state.notes.findIndex(
          (note) => note.noteId === action.payload
        );
        if (noteIndex !== -1) {
          state.history.push([...state.notes]);
          state.notes.splice(noteIndex, 1);
          // Réinitialisez l'avenir chaque fois que nous faisons une nouvelle action
          state.future = [];
        }
      });
  },
});

export const { undo, redo } = notesSlice.actions;
export default notesSlice.reducer;

const noteSelectedSlice = createSlice({
  name: "noteSelected",
  initialState: null as TNote | null,
  reducers: {
    setNoteSelected: (_state, action) => {
      return action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(notesService.fetchNotes.fulfilled, (state, action) => {
        // Si une note est déjà sélectionnée, vérifier qu'elle existe toujours
        if (state && state.noteId) {
          const noteStillExists = action.payload?.some(
            (note: TNote) => note.noteId === state.noteId
          );
          // Garder la sélection si la note existe encore
          if (noteStillExists) {
            return state;
          }
        }
        // Sinon, réinitialiser
        return null;
      })
      .addCase(notesService.deleteNoteById.fulfilled, (state, action) => {
        if (state && state.noteId === action.payload) {
          return null;
        }
      });
  },
});

export const { setNoteSelected } = noteSelectedSlice.actions;
export const noteSelectedReducer = noteSelectedSlice.reducer;

// Theme slice
const themeSlice = createSlice({
  name: "theme",
  initialState: {
    mode: (localStorage.getItem("themeMode") as "light" | "dark") || "dark",
  },
  reducers: {
    toggleTheme: (state) => {
      state.mode = state.mode === "dark" ? "light" : "dark";
      localStorage.setItem("themeMode", state.mode);
    },
    setThemeMode: (state, action) => {
      state.mode = action.payload;
      localStorage.setItem("themeMode", state.mode);
    },
  },
});

export const { toggleTheme, setThemeMode } = themeSlice.actions;
export const themeReducer = themeSlice.reducer;
