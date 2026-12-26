import { readdirSync } from "node:fs";
import path from "node:path";

/**
 * Names of the files in public/demos. Server only, and read at build time, so
 * a project whose file is missing never ships a button that opens nothing.
 */
export function demoFiles(): string[] {
  try {
    return readdirSync(path.join(process.cwd(), "public/demos"));
  } catch {
    return [];
  }
}
