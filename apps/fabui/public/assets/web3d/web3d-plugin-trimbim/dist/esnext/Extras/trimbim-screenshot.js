// Command-line script to generate trimbim model thumbnails
import { launchBrowser, launchServer, waitForModelsToFullyRender } from "@technology/web3d/dist/esnext/Helpers/test-utils.js";
import fs from "fs";
if (!process.argv[2]) {
    console.log(`Usage: node thumbnail-generator.js <TRIMBIM-FILE-PATH>`);
    process.exit(1);
}
fs.copyFileSync(process.argv[2], "model.trb");
const server = launchServer();
const browser = await launchBrowser();
const page = await browser.newPage();
await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
await page.evaluate(async () => {
    const viewer = document.querySelector("web3d-viewer");
    await viewer.load("/model.trb");
});
await waitForModelsToFullyRender(page, 1);
await page.screenshot({ path: "model.png" });
console.log("Screenshot saved to model.png");
fs.unlinkSync("model.trb");
await page.close();
await browser.close();
server.close();
//# sourceMappingURL=trimbim-screenshot.js.map