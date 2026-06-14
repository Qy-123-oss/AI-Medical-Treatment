#!/usr/bin/env node
/** Copy a medicalinfo.sql file into data/medicalinfo.sql and report case count. */

import { copyFileSync, existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(root, "data", "medicalinfo.sql");

const source = process.argv[2]
  ? resolve(process.argv[2])
  : [
      join(root, "medicalinfo.sql"),
      join(root, "..", "medicalinfo.sql"),
      join(root, "medicalinfo.sql.textClipping")
    ].find((p) => existsSync(p));

if (!source) {
  console.error("Usage: node scripts/import-medical-sql.mjs [/path/to/medicalinfo.sql]");
  console.error("Place your SQL file in the project root as medicalinfo.sql, then run this script.");
  process.exit(1);
}

const size = statSync(source).size;
if (size < 1024) {
  console.error(
    `Source file is too small (${size} bytes): ${source}\n` +
      "macOS .textClipping files usually contain only a filename, not SQL data.\n" +
      "Copy the real medicalinfo.sql file (often several hundred KB) and run again."
  );
  process.exit(1);
}

const sql = readFileSync(source, "utf8");
if (!/INSERT\s+INTO\s+`?cases`?/i.test(sql)) {
  console.error("No INSERT INTO cases statements found in the source file.");
  process.exit(1);
}

copyFileSync(source, target);
const inserts = (sql.match(/INSERT\s+INTO\s+`?cases`?/gi) || []).length;
console.log(`Installed SQL dataset -> ${target}`);
console.log(`INSERT blocks: ${inserts}, file size: ${(size / 1024).toFixed(1)} KB`);
console.log("Restart the server: npm run dev");
