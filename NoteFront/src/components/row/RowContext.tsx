import React, { ReactNode, FC, useRef } from "react";
import { EpositionRef } from "./RowEnum";

interface RowOpenState {
  openRows: { [key: string]: boolean };
  setOpenRows: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>;
  closeAllRows: () => void;
  draggedNoteRef: React.MutableRefObject<HTMLDivElement | null>
  positionRef?: React.MutableRefObject<EpositionRef | null>
}

const RowOpenContext = React.createContext<RowOpenState>({
  openRows: {},
  setOpenRows: () => { },
  closeAllRows: () => { },
  draggedNoteRef: { current: null },
  positionRef: { current: null }
});

const RowOpenProvider: FC<{ children?: ReactNode }> = ({ children }) => {
  const draggedNoteRef = useRef<HTMLDivElement | null>(null);
  const positionRef = useRef<EpositionRef | null>(null);
  const [openRows, setOpenRows] = React.useState<{ [key: string]: boolean }>({});
  
  const closeAllRows = () => {
    const newOpenRows = Object.keys(openRows).reduce((result) => {
      result = false;
      return result;
    }, {});
    setOpenRows(newOpenRows);
  };

  return (
    <RowOpenContext.Provider value={{
      openRows, setOpenRows,
      closeAllRows,
      draggedNoteRef,
      positionRef
    }}>
      {children}
    </RowOpenContext.Provider>
  );
};

export { RowOpenContext, RowOpenProvider };
