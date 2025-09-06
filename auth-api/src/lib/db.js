import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, "../../data");
const usersPath = path.join(dataDir, "users.json");

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(usersPath)) fs.writeFileSync(usersPath, JSON.stringify([]));

export function readUsers() {
  const raw = fs.readFileSync(usersPath, "utf-8");
  return JSON.parse(raw);
}

export function writeUsers(users) {
  fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
}
