import React, { useEffect, useState } from "react";
import { marked } from "marked";
import { gfmHeadingId } from "marked-gfm-heading-id";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { useTheme, Box } from "@mui/material";
import axiosInstance from "../../configuration/axiosConf";
import "./markdownRenderer.css";

// Configure marked avec les extensions
marked.use(gfmHeadingId());

const MarkdownRenderer: React.FC = () => {
  const theme = useTheme();
  const noteSelected = useSelector(
    (state: RootState) => state.noteSelectedReducer
  );
  const [htmlContent, setHtmlContent] = useState<string>("");
  const [blobUrls, setBlobUrls] = useState<Map<string, string>>(new Map());

  // Fonction pour charger une image avec authentification
  const loadAuthenticatedImage = async (url: string): Promise<string> => {
    try {
      // Vérifier si c'est une URL de notre API
      const baseUrl =
        import.meta.env.VITE_BASE_URL_API || "http://localhost:8080";
      if (!url.includes(baseUrl + "/api/upload/view/")) {
        return url; // URL externe, pas besoin d'auth
      }

      // Extraire juste le path pour axios
      const urlObj = new URL(url);
      const path = urlObj.pathname;

      const response = await axiosInstance.get(path, {
        responseType: "blob",
      });

      // Créer un blob URL
      const blobUrl = URL.createObjectURL(response.data);
      return blobUrl;
    } catch (error) {
      console.error("Erreur lors du chargement de l'image:", error);
      return url; // Retourner l'URL originale en cas d'erreur
    }
  };

  // Fonction pour remplacer les URLs d'images par des blob URLs
  const replaceImageUrls = async (html: string): Promise<string> => {
    const imgRegex = /<img[^>]+src="([^">]+)"/g;
    const matches = [...html.matchAll(imgRegex)];

    let modifiedHtml = html;
    const newBlobUrls = new Map(blobUrls);

    for (const match of matches) {
      const originalUrl = match[1];

      // Vérifier si on a déjà un blob URL pour cette image
      if (!newBlobUrls.has(originalUrl)) {
        const blobUrl = await loadAuthenticatedImage(originalUrl);
        newBlobUrls.set(originalUrl, blobUrl);
      }

      // Remplacer l'URL dans le HTML
      modifiedHtml = modifiedHtml.replace(
        originalUrl,
        newBlobUrls.get(originalUrl)!
      );
    }

    setBlobUrls(newBlobUrls);
    return modifiedHtml;
  };

  useEffect(() => {
    const processMarkdown = async () => {
      if (noteSelected?.content && noteSelected?.type === "Markdown") {
        // Convertir le markdown en HTML
        const html = marked.parse(noteSelected.content) as string;

        // Remplacer les URLs d'images par des blob URLs authentifiées
        const processedHtml = await replaceImageUrls(html);
        setHtmlContent(processedHtml);
      } else {
        setHtmlContent("");
      }
    };

    processMarkdown();

    // Cleanup: révoquer les blob URLs quand le composant est démonté
    return () => {
      blobUrls.forEach((blobUrl) => {
        if (blobUrl.startsWith("blob:")) {
          URL.revokeObjectURL(blobUrl);
        }
      });
    };
  }, [noteSelected?.content, noteSelected?.type]);

  if (!noteSelected || noteSelected?.type !== "Markdown") return null;
  if (!htmlContent) return null;

  // Gérer les clics sur les liens
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;

    // Vérifier si c'est un lien
    if (target.tagName === "A") {
      const link = target as HTMLAnchorElement;
      const href = link.getAttribute("href");

      // Vérifier si c'est un lien vers un fichier (#/files/fileId)
      if (href && href.startsWith("#/files/")) {
        e.preventDefault();
        const fileId = href.replace("#/files/", "");

        // Émettre un événement pour changer vers l'onglet files et sélectionner le fichier
        const changeTabEvent = new CustomEvent("changeTab", {
          detail: { tab: "files", fileId },
        });
        window.dispatchEvent(changeTabEvent);

        // Émettre un événement pour sélectionner le fichier après un délai
        setTimeout(() => {
          const selectFileEvent = new CustomEvent("selectFile", {
            detail: { fileId },
          });
          window.dispatchEvent(selectFileEvent);
        }, 300);
      }
    }
  };
  return (
    <Box
      className="markdown-renderer"
      onClick={handleClick}
      sx={{
        padding: (theme.custom?.padding.xs || 8) + "px",
        height: "100%",
        overflow: "auto",
        color: theme.palette.text.primary,
        "& h1, & h2, & h3, & h4, & h5, & h6": {
          color: theme.palette.text.primary,
          borderBottom: `1px solid ${theme.palette.divider}`,
          paddingBottom: "8px",
          marginTop: "24px",
          marginBottom: "16px",
        },
        "& h1": {
          fontSize: "2em",
          fontWeight: 700,
        },
        "& h2": {
          fontSize: "1.5em",
          fontWeight: 600,
        },
        "& h3": {
          fontSize: "1.25em",
          fontWeight: 600,
        },
        "& p": {
          lineHeight: 1.6,
          marginBottom: "16px",
        },
        "& code": {
          backgroundColor:
            theme.palette.mode === "dark"
              ? "rgba(255,255,255,0.1)"
              : "rgba(0,0,0,0.05)",
          padding: "2px 6px",
          borderRadius: "4px",
          fontFamily: "monospace",
          fontSize: "0.9em",
        },
        "& pre": {
          backgroundColor:
            theme.palette.mode === "dark"
              ? "rgba(255,255,255,0.05)"
              : "rgba(0,0,0,0.03)",
          padding: "16px",
          borderRadius: theme.custom?.borderRadius.medium || 8,
          overflow: "auto",
          border: `1px solid ${theme.palette.divider}`,
        },
        "& pre code": {
          backgroundColor: "transparent",
          padding: 0,
        },
        "& blockquote": {
          borderLeft: `4px solid ${theme.palette.primary.main}`,
          paddingLeft: "16px",
          marginLeft: 0,
          color: theme.palette.text.secondary,
          fontStyle: "italic",
        },
        "& ul, & ol": {
          paddingLeft: "24px",
          marginBottom: "16px",
        },
        "& li": {
          marginBottom: "8px",
        },
        "& a": {
          color: theme.palette.primary.main,
          textDecoration: "none",
          "&:hover": {
            textDecoration: "underline",
          },
        },
        "& table": {
          borderCollapse: "collapse",
          width: "100%",
          marginBottom: "16px",
        },
        "& th, & td": {
          border: `1px solid ${theme.palette.divider}`,
          padding: "8px 12px",
          textAlign: "left",
        },
        "& th": {
          backgroundColor:
            theme.palette.mode === "dark"
              ? "rgba(255,255,255,0.05)"
              : "rgba(0,0,0,0.03)",
          fontWeight: 600,
        },
        "& img": {
          maxWidth: "100%",
          height: "auto",
          borderRadius: theme.custom?.borderRadius.small || 4,
        },
        "& hr": {
          border: "none",
          borderTop: `1px solid ${theme.palette.divider}`,
          margin: "24px 0",
        },
      }}
      dangerouslySetInnerHTML={{ __html: htmlContent }}
    />
  );
};

export default MarkdownRenderer;
