import { compareScreenshots, createPage, launchBrowserRealGPU, launchServer, waitForModelsToFullyRender } from "./Helpers/test-utils.js";
describe("WebGPUVisual", () => {
    let server;
    let browser;
    let page;
    before(async () => {
        server = launchServer();
        browser = await launchBrowserRealGPU();
    });
    beforeEach((done) => {
        (async () => {
            page = await createPage(browser, done);
            done();
        })();
    });
    afterEach(async () => {
        await page.close();
    });
    it("webgpu.html", async () => {
        await page.goto('http://localhost:4001/demo/webgpu.html');
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.settings.fxaa = false;
        });
        await compareScreenshots("test/webgpu.png", page, 0.33);
    });
    after(async () => {
        await browser.close();
        server.close();
    });
});
//# sourceMappingURL=WebGPUVisual.spec.js.map