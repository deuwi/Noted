import axiosInstance from "../configuration/axiosConf";

export interface UploadedFile {
  fileId: string;
  originalName: string;
  storedName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  noteId?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface UploadResponse {
  message: string;
  file: {
    id: string;
    originalName: string;
    storedName: string;
    size: number;
    mimeType: string;
    url: string;
    createdAt: string;
  };
}

class UploadService {
  // Téléverser un fichier
  async uploadFile(
    file: File,
    noteId?: string,
    onProgress?: (progress: number) => void
  ): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("file", file);

    if (noteId) {
      formData.append("noteId", noteId);
    }

    const response = await axiosInstance.post("/api/upload", formData, {
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    });

    return response.data;
  }

  // Télécharger un fichier
  async downloadFile(fileId: string, filename: string): Promise<void> {
    const response = await axiosInstance.get(`/api/upload/${fileId}`, {
      responseType: "blob",
    });

    // Créer un lien de téléchargement
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;

    // Utiliser le nom du fichier fourni ou extraire des headers
    const contentDisposition = response.headers["content-disposition"];
    const filenameMatch = contentDisposition?.match(/filename="?(.+)"?/);
    link.download = filename || (filenameMatch ? filenameMatch[1] : "download");

    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  // Obtenir l'URL pour afficher un fichier (images)
  getViewUrl(fileId: string): string {
    const baseUrl =
      import.meta.env.VITE_BASE_URL_API || "http://localhost:8080";
    return `${baseUrl}/api/upload/view/${fileId}`;
  }

  // Supprimer un fichier
  async deleteFile(fileId: string): Promise<void> {
    await axiosInstance.delete(`/api/upload/${fileId}`);
  }

  // Lister les fichiers d'une note
  async getFilesByNoteId(noteId: string): Promise<UploadedFile[]> {
    const response = await axiosInstance.get(`/api/upload/note/${noteId}`);
    return response.data;
  }

  // Lister tous les fichiers de l'utilisateur
  async getAllUserFiles(): Promise<UploadedFile[]> {
    const response = await axiosInstance.get("/api/upload/user");
    return response.data;
  }

  // Formater la taille du fichier
  formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  }

  // Vérifier si le fichier est une image
  isImage(mimeType: string): boolean {
    return mimeType.startsWith("image/");
  }

  // Obtenir l'icône appropriée pour le type de fichier
  getFileIcon(mimeType: string): string {
    if (mimeType.startsWith("image/")) return "image";
    if (mimeType.includes("pdf")) return "pdf";
    if (mimeType.includes("word") || mimeType.includes("document"))
      return "doc";
    if (mimeType.includes("excel") || mimeType.includes("spreadsheet"))
      return "xls";
    if (mimeType.includes("powerpoint") || mimeType.includes("presentation"))
      return "ppt";
    if (mimeType.includes("text")) return "txt";
    if (
      mimeType.includes("zip") ||
      mimeType.includes("rar") ||
      mimeType.includes("7z")
    )
      return "zip";
    return "file";
  }

  // Générer le markdown pour insérer un fichier dans l'éditeur
  generateMarkdownLink(file: UploadedFile): string {
    const fileName = file.originalName;

    // Si c'est une image, utiliser la syntaxe d'image markdown avec l'URL de l'API
    if (this.isImage(file.mimeType)) {
      const url = this.getViewUrl(file.fileId);
      return `![${fileName}](${url})`;
    }

    // Pour les autres fichiers (PDF, documents), créer un lien qui redirige vers la page Documents
    // avec le fileId dans l'URL pour sélectionner automatiquement le fichier
    return `[${fileName}](#/files/${file.fileId})`;
  }
}

export default new UploadService();
