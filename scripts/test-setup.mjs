// Loader untuk test runner Node (node --test): resolve alias "@/..." ke src/
// dan tambahkan ekstensi .ts pada import polos. Tanpa dependensi tambahan.
import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const srcDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src");

registerHooks({
  resolve(specifier, context, nextResolve) {
    let target = specifier;
    if (target.startsWith("@/")) {
      target = pathToFileURL(path.join(srcDir, target.slice(2))).href;
    } else if ((target.startsWith("./") || target.startsWith("../")) && !path.extname(target)) {
      // Import relatif tanpa ekstensi: resolve terhadap URL pemanggil + tambah .ts
      const resolved = fileURLToPath(new URL(target, context.parentURL ?? pathToFileURL(srcDir + "/")));
      if (fs.existsSync(`${resolved}.ts`)) {
        target = pathToFileURL(`${resolved}.ts`).href;
      } else if (fs.existsSync(path.join(resolved, "index.ts"))) {
        target = pathToFileURL(path.join(resolved, "index.ts")).href;
      } else {
        target = pathToFileURL(resolved).href;
      }
      return nextResolve(target, context);
    }
    if (target.startsWith("file:")) {
      const filePath = fileURLToPath(target);
      if (!path.extname(filePath)) {
        if (fs.existsSync(`${filePath}.ts`)) {
          target = pathToFileURL(`${filePath}.ts`).href;
        } else if (fs.existsSync(path.join(filePath, "index.ts"))) {
          target = pathToFileURL(path.join(filePath, "index.ts")).href;
        }
      }
    }
    return nextResolve(target, context);
  },
});
