import React, { useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import "./codeEditor.css";
import { AppDispatch, RootState } from "../../store/store";
import { useDispatch, useSelector } from "react-redux";
import { setNoteSelected } from "../../store/slice";
import { notesService } from "../../store/actions";

const CodeEditor: React.FC = () => {
  const dispatch: AppDispatch = useDispatch();
  const noteSelected = useSelector(
    (state: RootState) => state.noteSelectedReducer
  );
  const themeMode = useSelector((state: RootState) => state.themeReducer.mode);
  const isMounted = useRef(false);

  const editorRef = useRef<any>(null);
  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
  };

  useEffect(() => {
    isMounted.current = true;

    // Écouter les événements d'insertion de syntaxe markdown
    const handleInsertMarkdown = (event: CustomEvent) => {
      if (editorRef.current && event.detail) {
        const editor = editorRef.current;
        const selection = editor.getSelection();
        const position = editor.getPosition();

        // Récupérer la syntaxe à insérer
        const syntax = event.detail.syntax || event.detail;

        if (selection && !selection.isEmpty()) {
          // Si du texte est sélectionné, on l'entoure avec la syntaxe
          const selectedText = editor.getModel().getValueInRange(selection);
          let newText = syntax;

          // Gestion spéciale pour gras et italique
          if (syntax === "**texte gras**") {
            newText = `**${selectedText}**`;
          } else if (syntax === "*texte italique*") {
            newText = `*${selectedText}*`;
          } else if (syntax === "`code`") {
            newText = `\`${selectedText}\``;
          } else if (syntax === "[texte](url)") {
            newText = `[${selectedText}](url)`;
          } else if (syntax.startsWith("![") || syntax.startsWith("[")) {
            // Si c'est déjà un lien markdown complet (fichier uploadé), on l'insère tel quel
            newText = syntax;
          } else {
            newText = syntax.replace(/texte|code|alt/, selectedText);
          }

          editor.executeEdits("", [
            {
              range: selection,
              text: newText,
            },
          ]);
        } else if (position) {
          // Sinon, on insère à la position du curseur
          editor.executeEdits("", [
            {
              range: {
                startLineNumber: position.lineNumber,
                startColumn: position.column,
                endLineNumber: position.lineNumber,
                endColumn: position.column,
              },
              text: syntax,
            },
          ]);
        }

        editor.focus();
      }
    };

    window.addEventListener(
      "insertMarkdown",
      handleInsertMarkdown as EventListener
    );

    return () => {
      isMounted.current = false;
      window.removeEventListener(
        "insertMarkdown",
        handleInsertMarkdown as EventListener
      );
    };
  }, []);

  const handleCodeChange = (newCode: string | undefined) => {
    if (newCode === undefined) return;
    if (noteSelected) {
      const updatedNote = {
        ...noteSelected,
        content: newCode ?? "",
      } as TNote;
      dispatch(setNoteSelected(updatedNote));
      dispatch(notesService.updateNote(updatedNote));
    }
  };

  return (
    <Editor
      onMount={handleEditorDidMount}
      onChange={handleCodeChange}
      // width={"100%"}
      height={"100%"}
      className="codeEditor"
      defaultValue="// some comment"
      language={noteSelected?.type?.toLocaleLowerCase() ?? "text"}
      value={noteSelected?.content ?? ""}
      theme={themeMode === "dark" ? "vs-dark" : "light"}
      loading={<div>Loading...</div>}
      options={{
        minimap: {
          enabled: false,
        },
        fontFamily: "Inter, system-ui, Avenir, Helvetica, Arial, sans-serif",
        fontLigatures: false,
        fontSize: 14,
        lineHeight: 1.6,
        letterSpacing: 0.5,
        wordWrap: "on",
        wordWrapColumn: 80,
        wrappingIndent: "same",
        scrollBeyondLastLine: false,
        scrollbar: {
          vertical: "hidden",
          horizontal: "hidden",
        },
        lineNumbers: "on",
        lineNumbersMinChars: 2,
      }}
    />
  );
};

export default CodeEditor;
