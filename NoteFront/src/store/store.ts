import { Action, ThunkAction, configureStore } from "@reduxjs/toolkit";
import notesReducer, { noteSelectedReducer, themeReducer } from "./slice";

export const store = configureStore({
  reducer: {
    notesReducer: notesReducer,
    noteSelectedReducer: noteSelectedReducer,
    themeReducer: themeReducer,
  },
});

export interface RootState {
  notesReducer: ReturnType<typeof notesReducer>;
  noteSelectedReducer: ReturnType<typeof noteSelectedReducer>;
  themeReducer: ReturnType<typeof themeReducer>;
}

export type AppDispatch = typeof store.dispatch;
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>;
