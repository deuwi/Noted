import { createAsyncThunk } from "@reduxjs/toolkit";
import axios, { AxiosError } from "axios";
import api from "../configuration/axiosConf";
const fetchNotes = createAsyncThunk<TNote[] | undefined>(
  "notes/fetchNotes",
  async (): Promise<TNote[] | undefined> => {
    const res = await api.get("/api/note", { withCredentials: true });
    return res.data;
  }
);
const getNoteById = async (id: string) => {
  const res = await api.get(`/api/note/${id}`, { withCredentials: true });
  return res.data;
};
const addNote = createAsyncThunk<TNote, string | undefined>(
  "notes/addNote",
  async (parent) => {
    const emptyNote: TNote = {
      name: "New Note",
      content: "",
      type: "Markdown",
      parentNoteId: parent ?? null,
    };
    const res = await api.post("/api/note", emptyNote, {
      withCredentials: true,
    });
    return res?.data;
  }
);

const updateNote = createAsyncThunk<TNote, TNote>(
  "notes/updateNote",
  async (note) => {
    await checkLogin(() =>
      api.put(`/api/note/${note.noteId}`, note, { withCredentials: true })
    );
    return note;
  }
);

const deleteNoteById = createAsyncThunk<string, string>(
  "notes/deleteNoteById",
  async (id) => {
    api.delete(`/api/note/${id}`, { withCredentials: true });
    return id;
  }
);

const checkLogin = async (action: Function) => {
  try {
    return action();
  } catch (error) {
    const axiosError = error as AxiosError;
    if (axiosError.response?.status === 401) redirectLogin();
  }
};
const getListLangues = async () => {
  return await axios.get(`/data/languages.json`);
};
export const notesService = {
  fetchNotes,
  getNoteById,
  addNote,
  updateNote,
  deleteNoteById,
  getListLangues,
};
const redirectLogin = () => {
  // window.location.href = "/login";
};
