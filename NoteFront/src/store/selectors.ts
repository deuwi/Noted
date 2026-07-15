import { createSelector } from "@reduxjs/toolkit";
import { RootState } from "./store";

export const notesSelector = (state: RootState) => state.notesReducer.notes;

export const noteSelectedSelector = (state: RootState) =>
  state.noteSelectedReducer;

export const parentNotesRedux = createSelector(
  notesSelector,
  (notes: TNote[]) =>
    Array.isArray(notes)
      ? notes.filter((note) => note && note.parentNoteId == null)
      : []
);

export const notesChild = (noteId: string) =>
  createSelector(notesSelector, (notes: TNote[]) =>
    Array.isArray(notes)
      ? notes.filter((note) => note && note.parentNoteId == noteId)
      : []
  );

export const notesFiltredRedux = (text?: string) =>
  createSelector(notesSelector, (notes: TNote[]) =>
    text?.trim()
      ? Array.isArray(notes)
        ? notes.filter(
            (note) =>
              note && note.name?.toLowerCase().includes(text.toLowerCase())
          )
        : []
      : notes
  );
