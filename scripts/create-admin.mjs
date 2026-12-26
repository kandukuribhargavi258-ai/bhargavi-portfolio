import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { DatabaseSync } from "node:sqlite";

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, (ans) => resolve(ans.trim())));
}

async function main() {
  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, "portfolio.db");
  const db = new DatabaseSync(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      name TEXT NOT NULL DEFAULT 'Kandukuri Bhargavi',
      password_hash TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  let email = process.env.ADMIN_EMAIL?.trim() || "";
  let password = process.env.ADMIN_PASSWORD || "";
  let name = process.env.ADMIN_NAME?.trim() || "Kandukuri Bhargavi";

  if (!email || !password) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    if (!email) email = await ask(rl, "Admin email: ");
    if (!name) name = (await ask(rl, "Admin name [Kandukuri Bhargavi]: ")) || "Kandukuri Bhargavi";
    if (!password) password = await ask(rl, "Admin password (min 8 characters): ");
    rl.close();
  }

  if (!email || !email.includes("@")) {
    console.error("Error: Please provide a valid admin email.");
    process.exit(1);
  }
  if (!password || password.length < 8) {
    console.error("Error: Password must be at least 8 characters.");
    process.exit(1);
  }

  const ts = new Date().toISOString();
  const passwordHash = hashPassword(password);
  const existing = db.prepare("SELECT id FROM admin_users WHERE lower(email) = lower(?)").get(email);

  if (existing) {
    db.prepare(
      "UPDATE admin_users SET name = ?, password_hash = ?, is_active = 1, updated_at = ? WHERE id = ?"
    ).run(name, passwordHash, ts, existing.id);
    console.log(`Updated admin account for ${email.toLowerCase()}.`);
  } else {
    db.prepare(
      "INSERT INTO admin_users (id, email, name, password_hash, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)"
    ).run(crypto.randomUUID(), email.toLowerCase(), name, passwordHash, ts, ts);
    console.log(`Created admin account for ${email.toLowerCase()}.`);
  }

  db.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
