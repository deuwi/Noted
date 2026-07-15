import { createContext, useState, useEffect } from "react";

type TResizeContext = {
  width: number;
  setWidth: React.Dispatch<React.SetStateAction<number>>;
};

const DEFAULT_WIDTH = 250;

export const ResizeContext = createContext({
  width: DEFAULT_WIDTH,
  setWidth: () => {},
} as TResizeContext);

type ResizeProviderProps = {
  children: React.ReactNode;
  storageKey?: string;
  defaultWidth?: number;
};

const ResizeProvider = ({
  children,
  storageKey = "treeStructure_width",
  defaultWidth = DEFAULT_WIDTH,
}: ResizeProviderProps) => {
  // Récupérer la largeur depuis localStorage ou utiliser la valeur par défaut
  const [width, setWidth] = useState(() => {
    const savedWidth = localStorage.getItem(storageKey);
    return savedWidth ? parseInt(savedWidth, 10) : defaultWidth;
  });

  // Sauvegarder la largeur dans localStorage à chaque changement
  useEffect(() => {
    localStorage.setItem(storageKey, width.toString());
  }, [width, storageKey]);

  return (
    <ResizeContext.Provider value={{ width, setWidth }}>
      {children}
    </ResizeContext.Provider>
  );
};
export default ResizeProvider;
