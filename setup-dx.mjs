import readline from 'node:readline/promises';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';

const filePath = 'devextreme-license.ts';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const fileExists = existsSync(filePath);
if (fileExists) {
  console.log(`File "${filePath}" already exists.`);
  const answer = await rl.question('Do you want to change the file? [y/n]\n');
  if (answer !== 'y') {
    console.log('No changes were made.');
    process.exit();
  }
}

const licenseKey = await rl.question(
  'Enter your DevExtreme license key from https://www.devexpress.com/ClientCenter/DownloadManager/\n'
);

rl.close();

await fs.writeFile(filePath, `export const licenseKey = '${licenseKey}';`);
console.log(`File "${filePath}" has been created with the provided license key.`);
