import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '..', '.env');
const examplePath = path.join(__dirname, '..', '.env.example');

function parseEnv(content) {
  const result = {};
  content.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const idx = trimmed.indexOf('=');
    if (idx === -1) return;
    result[trimmed.slice(0, idx)] = trimmed.slice(idx + 1);
  });
  return result;
}

function serializeEnv(obj) {
  return Object.entries(obj).map(([key, value]) => `${key}=${value}`).join('\n') + '\n';
}

let env = {};
if (fs.existsSync(envPath)) {
  env = parseEnv(fs.readFileSync(envPath, 'utf8'));
} else if (fs.existsSync(examplePath)) {
  env = parseEnv(fs.readFileSync(examplePath, 'utf8'));
}

if (!env.JWT_SECRET) {
  env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
  console.log('Generated a new JWT_SECRET');
}

if (!env.PORT) {
  env.PORT = '5000';
}

fs.writeFileSync(envPath, serializeEnv(env));
console.log(`.env written to ${envPath}`);
