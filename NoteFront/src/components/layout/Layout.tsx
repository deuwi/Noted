import React, { useContext, useState } from "react";
import MeasureResize from "../measureResize/MeasureResize";
import { useTheme, Box } from "@mui/material";
import { ResizeContext } from "../measureResize/ResizeContext";
import MarkdownToolbar from "../markdownRenderer/MarkdownToolbar";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { useViewMode } from "./ViewModeContext";

type LayoutProps = {
  leftColumn: React.ReactNode;
  viewTop: React.ReactNode;
  viewMain: React.ReactNode;
  viewAside?: React.ReactNode;
};

function Layout(props: LayoutProps) {
  const { leftColumn, viewTop, viewMain, viewAside } = props;
  const { width, setWidth } = useContext(ResizeContext);
  const [asideWidth, setAsideWidth] = useState(400); // Largeur par défaut du aside
  const { viewMode } = useViewMode();
  const theme = useTheme();
  const noteSelected = useSelector(
    (state: RootState) => state.noteSelectedReducer
  );

  const handleInsertSyntax = (syntax: string) => {
    // Dispatch custom event pour que CodeEditor puisse l'écouter
    window.dispatchEvent(new CustomEvent("insertMarkdown", { detail: syntax }));
  };

  return (
    <Box
      component="main"
      sx={{
        width: "95vw",
        height: "100vh",
        position: "relative",
        display: "flex",
        justifyContent: "space-around",
        flexShrink: 0,
      }}
    >
      {/* Left Column */}
      <Box
        sx={{
          width: `${width}px`,
          height: "100vh",
          display: "flex",
          flexShrink: 0,
          position: "relative",
        }}
      >
        {leftColumn}
      </Box>

      {/* Resizer */}
      <Box
        sx={{
          width: "5px",
          height: "100vh",
          cursor: "ew-resize",
          position: "relative",
          zIndex: 1000,
          flexShrink: 0,
          marginLeft: "-5px",
          transition: "background-color 0.3s ease",
          "&:hover": {
            backgroundColor: theme.palette.secondary.main,
          },
        }}
      >
        <MeasureResize
          width={width}
          setWidth={setWidth}
          className="divResizeTreeStructure"
          minWidth={200}
          maxWidth={700}
        />
      </Box>

      {/* View Container */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          height: "auto",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          gap: theme.spacing(1),
        }}
      >
        {/* View Top */}
        {viewTop && (
          <Box
            sx={{
              width: "auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              paddingLeft: theme.spacing(2),
              paddingTop: theme.spacing(1),
            }}
          >
            {viewTop}
          </Box>
        )}

        {/* View Main */}
        {noteSelected && (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              position: "relative",
              display: "flex",
              flexDirection: "column",
              gap: 0,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: `30px 0 0 0`,
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                flex: 1,
                display: "flex",
                gap: 0,
                minHeight: 0,
              }}
            >
              {/* Editor Section */}
              {(viewMode === "edit" || viewMode === "split") && (
                <Box
                  sx={{
                    flex: viewMode === "split" ? 1 : "none",
                    width: viewMode === "edit" ? "100%" : "auto",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    minWidth: 0,
                  }}
                >
                  {noteSelected?.type === "Markdown" && (
                    <MarkdownToolbar onInsert={handleInsertSyntax} />
                  )}
                  <Box sx={{ flex: 1, overflow: "auto" }}>{viewMain}</Box>
                </Box>
              )}

              {/* Resizer - Only in split mode */}
              {viewMode === "split" && viewAside && (
                <Box
                  sx={{
                    width: "5px",
                    height: "100%",
                    cursor: "ew-resize",
                    position: "relative",
                    zIndex: 1000,
                    flexShrink: 0,
                    transition: "background-color 0.3s ease",
                    "&:hover": {
                      backgroundColor: theme.palette.secondary.main,
                    },
                  }}
                >
                  <MeasureResize
                    width={asideWidth}
                    setWidth={setAsideWidth}
                    className="divResizeAside"
                    minWidth={250}
                    maxWidth={800}
                    reverse={true}
                  />
                </Box>
              )}

              {/* Preview Section */}
              {(viewMode === "preview" || viewMode === "split") &&
                viewAside && (
                  <Box
                    component="aside"
                    sx={{
                      width: viewMode === "split" ? `${asideWidth}px` : "100%",
                      height: "100%",
                      overflow: "auto",
                      flexShrink: 0,
                    }}
                  >
                    {viewAside}
                  </Box>
                )}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default Layout;
