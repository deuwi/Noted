import { Alert, Snackbar } from "@mui/material";
import { useState, useEffect } from "react";
import UploadService, { UploadedFile } from "../../services/UploadService";
import FileViewer from "./FileViewer";
import FileList from "./FileList";
import FileHeader from "./FileHeader";
import Layout from "../layout/Layout";
import ResizeProvider from "../measureResize/ResizeContext";

export default function FileManager() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  // Charger tous les fichiers de l'utilisateur au montage
  useEffect(() => {
    loadFiles();
  }, []);

  // Écouter les événements de sélection de fichier depuis les liens markdown
  useEffect(() => {
    const handleFileSelect = (event: CustomEvent) => {
      const fileId = event.detail?.fileId;
      console.log("FileManager - Événement selectFile reçu:", fileId);
      console.log("FileManager - Nombre de fichiers:", files.length);

      if (fileId && files.length > 0) {
        const file = files.find((f) => f.fileId === fileId);
        console.log("FileManager - Fichier trouvé:", file);

        if (file) {
          setSelectedFile(file);
          showSnackbar(`Fichier sélectionné: ${file.originalName}`, "success");
        } else {
          console.warn("FileManager - Fichier non trouvé dans la liste");
        }
      }
    };

    window.addEventListener("selectFile" as any, handleFileSelect);

    return () => {
      window.removeEventListener("selectFile" as any, handleFileSelect);
    };
  }, [files]);

  const loadFiles = async () => {
    try {
      const userFiles = await UploadService.getAllUserFiles();
      setFiles(userFiles);
    } catch (error) {
      console.error("Erreur lors du chargement des fichiers:", error);
      showSnackbar("Erreur lors du chargement des fichiers", "error");
    }
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    await uploadFile(selectedFiles[0]);
  };

  const uploadFile = async (file: File) => {
    // Vérifier la taille (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      showSnackbar(
        "Le fichier est trop volumineux. Taille maximale: 10MB",
        "error"
      );
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      await UploadService.uploadFile(file, undefined, (progress) => {
        setUploadProgress(progress);
      });

      showSnackbar("Fichier téléversé avec succès!", "success");
      await loadFiles(); // Recharger la liste des fichiers
    } catch (error) {
      console.error("Erreur lors du téléversement:", error);
      showSnackbar("Erreur lors du téléversement du fichier", "error");
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (fileId: string, fileName: string) => {
    if (!window.confirm(`Supprimer le fichier "${fileName}" ?`)) return;

    try {
      await UploadService.deleteFile(fileId);
      showSnackbar("Fichier supprimé avec succès", "success");
      await loadFiles(); // Recharger la liste
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      showSnackbar("Erreur lors de la suppression du fichier", "error");
    }
  };

  const handleDownload = async (fileId: string, fileName: string) => {
    try {
      await UploadService.downloadFile(fileId, fileName);
    } catch (error) {
      console.error("Erreur lors du téléchargement:", error);
      showSnackbar("Erreur lors du téléchargement du fichier", "error");
    }
  };

  const handleInsertInEditor = (file: UploadedFile) => {
    const markdown = UploadService.generateMarkdownLink(file);

    // Dispatcher un événement custom pour insérer dans l'éditeur
    const event = new CustomEvent("insertMarkdown", {
      detail: { syntax: markdown },
    });
    window.dispatchEvent(event);

    showSnackbar(`Lien inséré dans l'éditeur: ${file.originalName}`, "success");
  };

  // Drag & Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadFile(e.dataTransfer.files[0]);
    }
  };

  const showSnackbar = (message: string, severity: "success" | "error") => {
    setSnackbar({ open: true, message, severity });
  };

  const closeSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <ResizeProvider storageKey="files_leftColumn_width">
      <Layout
        leftColumn={
          <FileList
            files={files}
            selectedFile={selectedFile}
            uploading={uploading}
            uploadProgress={uploadProgress}
            dragActive={dragActive}
            onFileSelect={setSelectedFile}
            onFileUpload={handleFileUpload}
            onDelete={handleDelete}
            onDownload={handleDownload}
            onInsertInEditor={handleInsertInEditor}
            onDrag={handleDrag}
            onDrop={handleDrop}
          />
        }
        viewTop={<FileHeader selectedFile={selectedFile} />}
        viewMain={<FileViewer file={selectedFile} />}
      />

      {/* Snackbar pour les notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </ResizeProvider>
  );
}
