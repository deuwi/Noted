import {
  Components,
  PaletteOptions,
  Theme,
  createTheme,
  PaletteMode,
} from "@mui/material";
import "../index.css";

const getDesignTokens = (mode: PaletteMode): PaletteOptions => ({
  mode,
  ...(mode === "dark"
    ? {
        // Dark mode palette - Noted Project Modern Design
        primary: {
          main: "#303f30ff", // Surface color for cards/panels
          dark: "#1E1E2E", // Main background
          light: "#3A3A4B",
        },
        secondary: {
          main: "#4ADE80", // Accent vert for buttons/links/hover
          light: "#86EFAC",
          dark: "#22C55E",
        },
        success: {
          main: "#4ADE80", // Accent green for positive actions
          light: "#86EFAC",
          dark: "#22C55E",
        },
        background: {
          default: "#1E1E2E", // Main background (gris bleu foncé mat)
          paper: "#303f30ff", // Surface (cartes, panneaux)
        },
        grey: {
          50: "#F5F5F5",
          100: "#E5E5E5",
          200: "#D4D4D4",
          300: "#A3A3A3",
          400: "#A0A0B2", // Texte secondaire / commentaires
          500: "#737373",
          600: "#525252",
          700: "#404040",
          800: "#262626",
          900: "#171717",
        },
        text: {
          primary: "#FFFFFF", // Texte principal
          secondary: "#A0A0B2", // Texte secondaire / commentaires
        },
        divider: "rgba(255, 255, 255, 0.1)", // Bordures légères
      }
    : {
        // Light mode palette (keeping original for now)
        primary: {
          main: "#066659de",
          dark: "#044d43",
        },
        secondary: {
          main: "#a5d296",
        },
        background: {
          default: "#eefcee",
          paper: "#ffffff",
        },
        grey: {
          50: "#f5f5f5",
        },
        text: {
          primary: "#303030de",
        },
      }),
});

const palette: PaletteOptions = {
  primary: {
    main: "#303f30ff" as string, // Surface color
    dark: "#1E1E2E", // Main background
    light: "#3A3A4B",
  },
  secondary: {
    main: "#4ADE80", // Accent vert
    light: "#86EFAC",
    dark: "#22C55E",
  },
  success: {
    main: "#4ADE80", // Accent green
    light: "#86EFAC",
    dark: "#22C55E",
  },
  background: {
    default: "#1E1E2E", // Main background
    paper: "#8181afff", // Surface
  },
  grey: {
    50: "#F5F5F5",
    400: "#A0A0B2", // Texte secondaire
    600: "#525252",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "#A0A0B2",
  },
  divider: "rgba(255, 255, 255, 0.1)",
};
const components: Components<Omit<Theme, "components">> = {
  MuiAccordion: {
    styleOverrides: {
      root: (theme) => ({
        backgroundColor: theme.theme.palette.background.default,
        color: theme.theme.palette.text.primary,
      }),
    },
  },
  MuiCard: {
    styleOverrides: {
      root: (theme) => ({
        backgroundColor: theme.theme.palette.background.paper,
        opacity: 1,
        color: theme.theme.palette.text.primary,
      }),
    },
  },
  MuiCardHeader: {
    styleOverrides: {
      root: (theme) => ({
        color: theme.theme.palette.primary.light,
      }),
    },
  },
  MuiSelect: {
    styleOverrides: {
      root: {
        margin: 0,
        padding: 0,
        maxWidth: "110px",
        maxHeight: 30, // S'assure que la hauteur n'est pas trop grande
        fontSize: "0.7rem",
      },
      icon: {
        color: "#4ADE80", // Accent vert for icons
      },
    },
  },
  MuiTextField: {
    styleOverrides: {
      root: {
        p: 0,
        m: 0,
        // maxHeight: "30px",
        // maxWidth: "80%",
        position: "relative",
      },
    },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      input: {
        p: 0,
        height: "100%",
      },
      root: {
        p: 0,
        m: 0,
        color: "#F5F5F5",
        borderColor: "blue",
        sx: {
          p: 0,
          m: 0,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "blue",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "blue",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "blue",
          },
        },
      },
    },
  },
  MuiNativeSelect: {
    styleOverrides: {
      root: {
        p: 0,
        m: 0,
        color: "purple",
      },
    },
  },
  MuiButtonBase: {
    styleOverrides: {
      root: {
        margin: "0",
        padding: "0",
        transition: "all 0.2s ease-in-out", // Smooth transitions
        "&:hover": {
          backgroundColor: "rgba(74, 222, 128, 0.15)", // Vert translucide hover
        },
      },
    },
  },
  MuiButton: {
    styleOverrides: {
      root: {
        padding: "0",
        margin: "0",
        display: "flex",
        justifyContent: "center",
        transition: "all 0.2s ease-in-out", // Smooth transitions
        "&:hover": {
          backgroundColor: "rgba(74, 222, 128, 0.15)", // Vert translucide hover
          boxShadow: "0 0 20px rgba(74, 222, 128, 0.3)", // Subtle glow effect
        },
      },
    },
  },
  MuiFormControl: {
    styleOverrides: {
      root: {
        margin: 0,
        padding: 0,
        width: "100%",
        height: "100%",
        position: "relative",
      },
    },
  },
  MuiInputBase: {
    styleOverrides: {
      input: {
        input: "0 !important",
      },
      root: {
        p: 0,
        m: 0,
        position: "relative",
      },
    },
  },
  MuiInput: {
    styleOverrides: {
      root: {
        // maxHeight: "40px",
        // height: "40px",
        padding: "0",
        margin: "0",
        position: "relative",
      },
    },
  },
};
const theme = createTheme({
  palette,
  components,
});

export const createAppTheme = (mode: PaletteMode) =>
  createTheme({
    palette: getDesignTokens(mode),
    components,
    shape: {
      borderRadius: 8, // Default border radius
    },
    spacing: 8, // Base spacing unit (1 = 8px, 2 = 16px, etc.)
    typography: {
      fontFamily:
        "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      h1: { fontWeight: 700, fontSize: "2.5rem" },
      h2: { fontWeight: 700, fontSize: "2rem" },
      h3: { fontWeight: 600, fontSize: "1.75rem" },
      h4: { fontWeight: 600, fontSize: "1.5rem" },
      h5: { fontWeight: 600, fontSize: "1.25rem" },
      h6: { fontWeight: 600, fontSize: "1.125rem" },
      body1: { fontWeight: 400, fontSize: "1rem" },
      body2: { fontWeight: 400, fontSize: "0.875rem" },
      caption: { fontWeight: 300, fontStyle: "italic", fontSize: "0.75rem" },
    },
    // Custom spacing values
    custom: {
      borderRadius: {
        small: 4,
        medium: 8,
        large: 12,
        xlarge: 15,
      },
      padding: {
        xs: 4,
        sm: 8,
        md: 12,
        lg: 16,
        xl: 24,
      },
      margin: {
        xs: 4,
        sm: 8,
        md: 12,
        lg: 16,
        xl: 24,
      },
    },
  } as any);

export default theme;
