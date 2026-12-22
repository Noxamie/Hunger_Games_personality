// The repository also publishes the main branch root. Keep both outputs identical.
import { cpSync, readdirSync, existsSync, unlinkSync } from "node:fs";
if (existsSync("assets"))
  for (const item of readdirSync("assets")) {
    if (
      !existsSync("dist/assets/" + item) &&
      /^(index-|Report-|cormorant-garamond-|cinzel-|manrope-)/.test(item)
    )
      unlinkSync("assets/" + item);
  }
for (const item of readdirSync("dist"))
  cpSync("dist/" + item, item, { recursive: true });
