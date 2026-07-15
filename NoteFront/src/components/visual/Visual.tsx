import { useEffect, useState } from "react";
import CodeEditor from "../codeEditor/CodeEditor";
import "./style/visual.css";
import "./style/prism.css";
import "./visual.css";
import { useAppSelector } from "../../app/hooks";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import Mermaid from "../Mermaid";
import { notesSelector } from "../../store/selectors";
import { notesService } from "../../store/actions";
import { Fade, Box } from "@mui/material";

const Visual = () => {
  const notes = useAppSelector(notesSelector);
  const [showContent, setShowContent] = useState(false);

  const noteSelected = useSelector(
    (state: RootState) => state.noteSelectedReducer
  );

  useEffect(() => {
    notesService.fetchNotes();
  }, []);

  useEffect(() => {
    setShowContent(false);
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 50);
    return () => clearTimeout(timer);
  }, [noteSelected?.noteId]);

  const renderNoteComponent = () => {
    if (!noteSelected) return notes[0]?.content ? <Mermaid /> : null;

    switch (noteSelected?.type) {
      case "Kanban":
        return <>{"<Kanban />"}</>;
      case "Markdown":
        return <CodeEditor />;
      default:
        return <CodeEditor />;
    }
  };

  return (
    <Fade in={showContent} timeout={400}>
      <Box sx={{ height: "100%", width: "100%" }}>{renderNoteComponent()}</Box>
    </Fade>
  );
};
export default Visual;
