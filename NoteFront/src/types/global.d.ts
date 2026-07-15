// Global type definitions for the application

import "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Theme {
    custom?: {
      borderRadius: {
        small: number;
        medium: number;
        large: number;
        xlarge: number;
      };
      padding: {
        xs: number;
        sm: number;
        md: number;
        lg: number;
        xl: number;
      };
      margin: {
        xs: number;
        sm: number;
        md: number;
        lg: number;
        xl: number;
      };
    };
  }
  interface ThemeOptions {
    custom?: {
      borderRadius?: {
        small?: number;
        medium?: number;
        large?: number;
        xlarge?: number;
      };
      padding?: {
        xs?: number;
        sm?: number;
        md?: number;
        lg?: number;
        xl?: number;
      };
      margin?: {
        xs?: number;
        sm?: number;
        md?: number;
        lg?: number;
        xl?: number;
      };
    };
  }
}

declare global {
  interface TNote {
    noteId?: string;
    name: string;
    content: string;
    type: string;
    parentNoteId?: string | null;
    createdAt?: string;
    updatedAt?: string;
  }

  interface TList {
    listId?: string;
    name: string;
    description?: string;
    createdAt?: string;
    updatedAt?: string;
  }

  interface TTask {
    taskId?: string;
    title: string;
    description?: string;
    completed: boolean;
    priority?: string;
    dueDate?: string;
    listId?: string;
    createdAt?: string;
    updatedAt?: string;
  }
}

export {};
