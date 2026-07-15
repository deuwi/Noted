import axios from "axios";
import { writeFileSync } from "fs";
import { join } from "path";

(async () => {
  try {
    const response = await axios.get("http://localhost:5173/public/data/languages.json");
    const target = join("C:/Users/Deuwi/Documents/Project/dot/NoteFront/src/components/visual/codeEditor/ace-mode.ts");

    let importLines = "";
    for (const language of response.data) {
      importLines += `import "ace-builds/src-noconflict/mode-${language.label}";\n`;
    }

    writeFileSync(target, importLines, "utf8");
    console.log("Fichier ace-modes.ts généré avec succès.");
  } catch (error) {
    console.error("Erreur lors de la génération du fichier ace-modes.ts :", error);
  }
})();
