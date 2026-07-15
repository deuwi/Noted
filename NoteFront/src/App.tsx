import Router from "./Router";
import { BrowserRouter } from "react-router-dom";
import { Provider, useSelector } from "react-redux";
import { store, RootState } from "./store/store";
import UserAuthServices from "./services/FirebaseAuth";
import { useEffect, useMemo } from "react";

import "@fontsource/roboto/700.css";
import { ThemeProvider } from "@mui/material";
import { createAppTheme } from "./style/theme";

function AppContent() {
  const themeMode = useSelector((state: RootState) => state.themeReducer.mode);
  const theme = useMemo(() => createAppTheme(themeMode), [themeMode]);

  useEffect(() => {
    // Update CSS variables when theme changes
    const root = document.documentElement;
    if (themeMode === "dark") {
      document.body.classList.add("dark-mode");
      document.body.classList.remove("light-mode");
      root.style.setProperty("--color-background", "#0f1011");
      root.style.setProperty("--color-white", "#eefcee");
      root.style.setProperty("--color-light", "#8f9194");
      root.style.setProperty("--color-dark", "#262629");
      root.style.setProperty("--color-dark-second", "#4e4e4d");
      root.style.setProperty("--font-color", "#303030de");
      root.style.setProperty("--font-color-light", "#8f9194");
      root.style.setProperty("--color-second", theme.palette.secondary.main);
    } else {
      document.body.classList.add("light-mode");
      document.body.classList.remove("dark-mode");
      root.style.setProperty("--color-background", "#ffffff");
      root.style.setProperty("--color-white", "#303030de");
      root.style.setProperty("--color-light", "#e0e0e0");
      root.style.setProperty("--color-dark", "#f5f5f5");
      root.style.setProperty("--color-dark-second", "#e8e8e8");
      root.style.setProperty("--font-color", "#eefcee");
      root.style.setProperty("--font-color-light", "#666666");
      root.style.setProperty("--color-second", theme.palette.secondary.main);
    }
  }, [themeMode, theme]);

  useEffect(() => {
    // Initialize token refresh mechanism
    UserAuthServices.setupTokenRefresh();

    // Listen for auth state changes to update tokens
    const unsubscribe = UserAuthServices.onAuthStateChanged(async (user) => {
      if (user) {
        // User is signed in, ensure we have fresh tokens
        try {
          const idToken = await user.getIdToken();
          localStorage.setItem("authToken", idToken);
          localStorage.setItem("token", idToken);
        } catch (error) {
          console.error("Error getting ID token:", error);
        }
      } else {
        // User is signed out, clear tokens
        localStorage.removeItem("authToken");
        localStorage.removeItem("token");
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <Router />
      </BrowserRouter>
    </ThemeProvider>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;
