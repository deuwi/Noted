import { writeFileSync } from 'fs';
import path from 'path';
fetch(
  'https://api.github.com/repos/ajaxorg/ace-builds/contents/src-noconflict'
)
  .then((res) => res.json())
  .then(async (json) => {
    const langs = Object.keys(json)
    .filter((key) => json[key].name.includes("mode-") && json[key].name.endsWith('.js'))
    .map((key) => {
      return {
        label: json[key].name.replace('mode-', '').replace('.js', ''),
        value: key,
      };
    });
    const file = '../public/data/languages.json';
    const data = JSON.stringify(langs, null, 4);
    const currentDir = process.cwd(); // Utilise le répertoire de travail actuel
    const filePath = path.join(currentDir, file);
    writeFileSync(filePath, data);
    console.log('File written successfully');
  });
