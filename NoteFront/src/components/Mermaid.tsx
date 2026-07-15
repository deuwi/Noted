import React, { useEffect } from "react";
import mermaid from "mermaid";
import { RootState } from "../store/store";
import { useSelector } from "react-redux";

const DEFAULT_CONFIG = {
  startOnLoad: true,
  theme: "forest",
  logLevel: "fatal",
  securityLevel: "strict",
  arrowMarkerAbsolute: false,
  flowchart: {
    htmlLabels: true,
    curve: "linear",
  },
  sequence: {
    diagramMarginX: 50,
    diagramMarginY: 10,
    actorMargin: 50,
    width: 150,
    height: 65,
    boxMargin: 10,
    boxTextMargin: 5,
    noteMargin: 10,
    messageMargin: 35,
    mirrorActors: true,
    bottomMarginAdj: 1,
    useMaxWidth: true,
    rightAngles: false,
    showSequenceNumbers: false,
  },
  gantt: {
    titleTopMargin: 25,
    barHeight: 20,
    barGap: 4,
    topPadding: 50,
    leftPadding: 75,
    gridLineStartPadding: 35,
    fontSize: 11,
    fontFamily: '"Open-Sans", "sans-serif"',
    numberSectionStyles: 4,
    axisFormat: "%Y-%m-%d",
  },
};

const Mermaid = () => {
  const noteSelected = useSelector(
    (state: RootState) => state.noteSelectedReducer
  );
  const [waiting, setWaiting] = React.useState(false);
  const [mermaidContent, setMermaidContent] = React.useState<string>("");

  mermaid.initialize({ ...DEFAULT_CONFIG });

  useEffect(() => {
    if (noteSelected?.content) {
      // Extraire les blocs de code mermaid du contenu markdown
      const mermaidRegex = /```mermaid\s*([\s\S]*?)```/g;
      const matches = noteSelected.content.match(mermaidRegex);

      if (matches && matches.length > 0) {
        // Extraire le contenu du premier bloc mermaid
        const content = matches[0]
          .replace(/```mermaid\s*/, "")
          .replace(/```$/, "")
          .trim();
        setMermaidContent(content);
        setWaiting(true);
      } else {
        setMermaidContent("");
      }
    } else {
      setMermaidContent("");
    }
  }, [noteSelected?.content]);

  useEffect(() => {
    if (waiting && mermaidContent) {
      setTimeout(() => {
        setWaiting(false);
        mermaid.contentLoaded();
      }, 10);
    }
  }, [waiting, mermaidContent]);

  if (!noteSelected || noteSelected?.type !== "Markdown") return null;
  if (!mermaidContent) return null;
  if (waiting) return null;

  return <div className="mermaid">{mermaidContent}</div>;
};

export default Mermaid;
