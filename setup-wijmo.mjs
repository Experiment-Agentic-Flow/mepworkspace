import fs from 'node:fs/promises';

const filePath = 'wijmo-license.ts';

// Read the licenseKey from environment variables, if not found use a placeholder
const licenseKey = process.env.bamboo_WIJMO_KEY_SECRET || process.env.WIJMO_LICENSE_KEY || 'NoLicenseDefined';

//Create the license file
await fs.writeFile(filePath, `export const wijmoLicenseKey = '${licenseKey}';`);

// Log if the license was found or not
if (licenseKey === 'NoLicenseDefined') {
  console.log(`No Wijmo License was found. A placeholder has been used and written to "${filePath}".`);
} else {
  console.log(`File "${filePath}" has been created with the provided license key.`);
}
