import { useState, useEffect } from "react";
import HeaderVisual from "../../components/headerVisual/HeaderVisual";
import Layout from "../../components/layout/Layout";
import ResizeProvider from "../../components/measureResize/ResizeContext";
import { RowOpenProvider } from "../../components/row/RowContext";
import TreeStructure from "../../components/treeStructure/TreeStructure";
import Visual from "../../components/visual/Visual";
import MarkdownRenderer from "../../components/markdownRenderer/MarkdownRenderer";
import "./home.css";
import Nav from "../../components/nav/Nav";
import UserInfo from "../../components/user/UserInfo";
import Parametre from "../../components/parametre/Parametre";
import GoogleCalendar from "../../components/google/googleCalendar/GoogleCalendar";
import FileManager from "../../components/fileManager/FileManager";
import { useTheme } from "@mui/material";
import { ViewModeProvider } from "../../components/layout/ViewModeContext";
export enum EContentVisible {
  user = "user",
  editor = "editor",
  calendar = "calendar",
  files = "files",
  empty = "empty",
}
function Home() {
  const theme = useTheme();
  const [contentVisible, setContentVisible] = useState<string>("empty");

  // Écouter les événements de changement d'onglet (depuis les liens markdown)
  useEffect(() => {
    const handleChangeTab = (event: CustomEvent) => {
      const tab = event.detail?.tab;
      if (tab) {
        setContentVisible(tab);
      }
    };

    window.addEventListener("changeTab" as any, handleChangeTab);

    return () => {
      window.removeEventListener("changeTab" as any, handleChangeTab);
    };
  }, []);
  const contents = {
    [EContentVisible.user]: <Parametre />,
    [EContentVisible.editor]: (
      <ViewModeProvider>
        <ResizeProvider storageKey="editor_leftColumn_width">
          <Layout
            leftColumn={
              <RowOpenProvider>
                <TreeStructure />
              </RowOpenProvider>
            }
            viewTop={<HeaderVisual />}
            viewMain={<Visual />}
            viewAside={<MarkdownRenderer />}
          />
        </ResizeProvider>
      </ViewModeProvider>
    ),
    [EContentVisible.calendar]: <GoogleCalendar />,
    [EContentVisible.files]: <FileManager />,
    [EContentVisible.empty]: <div className="empty">Empty</div>,
  };
  return (
    <div className="home">
      <Nav action={setContentVisible} />
      {contents[contentVisible as keyof typeof contents]}
    </div>
  );
}
export default Home;
