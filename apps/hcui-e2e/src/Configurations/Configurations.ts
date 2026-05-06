import { config } from 'dotenv';
import { resolve } from 'path';

// Load .env relative to this file so env vars are available regardless of
// which directory playwright is invoked from (workspace root, project dir, or VS Code).
config({ path: resolve(__dirname, '../../.env') });

const username = process.env.LOGIN_USERNAME;
if (!username) {
  throw new Error('Missing required environment variable: LOGIN_USERNAME');
}

const password = process.env.LOGIN_PASSWORD;
if (!password) {
  throw new Error('Missing required environment variable: LOGIN_PASSWORD');
}

export const Config = {
  username,
  password,
  loginUrl: 'https://dev-hcui.trimbleplatform.ninja/login?automation=true',
};