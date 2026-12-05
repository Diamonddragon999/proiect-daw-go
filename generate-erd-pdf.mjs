import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const root = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(root, "backend", "cmd", "server", "data", "fmi.sqlite");
const docsDir = path.join(root, "docs", "database_docs");
const input = path.join(docsDir, "erd.mmd");
const outputDir = path.join(docsDir, "erd_pdfs");
const versionPattern = /^erd-v(\d+)\.pdf$/;

if (!fs.existsSync(dbPath)) {
  console.error(`Database not found: ${dbPath}`);
  process.exit(1);
}

const db = new DatabaseSync(dbPath, { readOnly: true });
const tables = db
  .prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name",
  )
  .all()
  .map((row) => row.name);

const lines = ["erDiagram"];
const relations = [];
for (const table of tables) {
  const columns = db.prepare(`PRAGMA table_info("${table}")`).all();
  const foreignKeys = db.prepare(`PRAGMA foreign_key_list("${table}")`).all();
  const fkColumns = new Set(foreignKeys.map((fk) => fk.from));

  lines.push(`    ${table} {`);
  for (const column of columns) {
    const type = (column.type || "TEXT").replace(/\W+/g, "_");
    const keys = [column.pk ? "PK" : null, fkColumns.has(column.name) ? "FK" : null].filter(Boolean);
    lines.push(`        ${type} ${column.name}${keys.length ? ` ${keys.join(", ")}` : ""}`);
  }
  lines.push("    }");

  for (const fk of foreignKeys) {
    const fromColumn = columns.find((column) => column.name === fk.from);
    const parentSide = fromColumn?.notnull ? "||" : "|o";
    relations.push(`    ${fk.table} ${parentSide}--o{ ${table} : "${fk.from}"`);
  }
}
db.close();

lines.push(...relations);
fs.writeFileSync(input, `${lines.join("\n")}\n`);

fs.mkdirSync(outputDir, { recursive: true });

const latestVersion = fs
  .readdirSync(outputDir)
  .map((name) => versionPattern.exec(name))
  .filter(Boolean)
  .reduce((max, match) => Math.max(max, Number(match[1])), 0);

const nextVersion = String(latestVersion + 1).padStart(3, "0");
const output = path.join(outputDir, `erd-v${nextVersion}.pdf`);

const result = spawnSync(
  "npx",
  ["-y", "@mermaid-js/mermaid-cli", "-i", input, "-o", output],
  { stdio: "inherit", shell: true },
);

if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
console.log(`ERD written to ${output}`);
