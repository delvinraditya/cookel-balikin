// Pakai: npm run hash-password, lalu ketik password. Hasilnya untuk ADMIN_PASSWORD_HASH.
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";

const rl = createInterface({ input: process.stdin, output: process.stderr });
const password = await rl.question("Password baru: ");
rl.close();

if (password.length < 8) {
  console.error("Password minimal 8 karakter.");
  process.exit(1);
}

const salt = randomBytes(16);
console.log(`${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`);
