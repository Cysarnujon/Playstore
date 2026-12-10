import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const required = [
  "index.html", "styles.css", "manifest.webmanifest", "sw.js", "src/main.js", "src/geographic-map.js", "src/domain.js", "src/persistence.js", "src/offline.js",
  "tests/domain.test.js"
];
const missing = required.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error("Arquivos obrigatórios ausentes:", missing.join(", "));
  process.exit(1);
}
const scripts = ["src/main.js", "src/geographic-map.js", "src/domain.js", "src/persistence.js", "src/offline.js", "sw.js", "tests/domain.test.js"];
for (const script of scripts) {
  const result = spawnSync(process.execPath, ["--check", path.join(root, script)], { encoding: "utf8" });
  if (result.status !== 0) {
    process.stderr.write(result.stderr || "Falha de sintaxe em " + script);
    process.exit(result.status || 1);
  }
}
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const domain = fs.readFileSync(path.join(root, "src/domain.js"), "utf8");
const mainSource = fs.readFileSync(path.join(root, "src/main.js"), "utf8");
if (!/^export\\s+(?:const|let|var|function|class)\\s+ACTIVITIES\\b/m.test(domain) || !/\\bACTIVITIES\\b/.test(mainSource)) {
  console.error("O módulo de domínio não exporta ACTIVITIES, exigida pela aplicação.");
  process.exit(1);
}
if (!html.includes("./src/main.js") || !html.includes("./styles.css") || !html.includes("./manifest.webmanifest") || !html.includes("connectionStatus")) {
  console.error("A entrada HTML não referencia o módulo principal e a folha de estilos.");
  process.exit(1);
}
const worker = fs.readFileSync(path.join(root, "sw.js"), "utf8");
if (!worker.includes("APP_FILES") || !worker.includes("request.mode === \"navigate\"")) {
  console.error("O service worker não contém o cache essencial e o fallback de navegação.");
  process.exit(1);
}
console.log("ATLAS build-check: estrutura, entrada, manifest, service worker e sintaxe verificados.");
