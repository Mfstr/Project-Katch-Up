import crypto from 'node:crypto';
import fs from 'node:fs';

const secret = process.env.JWT_SECRET || 'super-secret-jwt-token-with-at-least-32-characters-long';

function signJwt(role) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      iss: 'supabase-demo',
      role,
      exp: 1983812996,
    }),
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${signature}`;
}

const anonKey = process.env.SUPABASE_ANON_KEY || signJwt('anon');
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || signJwt('service_role');

fs.mkdirSync('/secrets', { recursive: true });
fs.writeFileSync(
  '/secrets/keys.env',
  `SUPABASE_ANON_KEY=${anonKey}\nSUPABASE_SERVICE_ROLE_KEY=${serviceRoleKey}\n`,
  { mode: 0o644 },
);

console.log('[keys-init] Supabase API keys ready.');
