import { createPage, initApiForTesting, launchBrowser, launchServer, waitForModelsToFullyRender, } from "../Helpers/test-utils.js";
import { expect } from "chai";
import { Vector3 } from "three";
describe("ClipPlaneTool", () => {
    let server;
    let browser;
    let page;
    before((done) => {
        server = launchServer();
        (async () => {
            browser = await launchBrowser();
            page = await createPage(browser, done);
            await page.goto("http://localhost:4001/demo/clipping.html");
            await initApiForTesting(page);
            await waitForModelsToFullyRender(page);
            done();
        })();
    });
    it("ClipPlane clear", async () => {
        const page = await createPage(browser, () => { });
        await page.goto("http://localhost:4001/demo/clipping.html");
        const result = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            let addCount = 0;
            viewer.addEventListener("clipplaneadded" /* ClipPlaneEventName.Added */, () => addCount++);
            let removeCount = 0;
            viewer.addEventListener("clipplaneremoved" /* ClipPlaneEventName.Removed */, () => removeCount++);
            const tool = viewer.tools.clipPlane;
            tool.add(new Vector3(), new Vector3());
            tool.add(new Vector3(), new Vector3());
            const count = tool.getClipPlanes().length;
            tool.clear();
            const clearCount = tool.getClipPlanes().length;
            return { addCount, removeCount, count, clearCount };
        });
        expect(result.addCount).to.equal(2);
        expect(result.removeCount).to.equal(2);
        expect(result.count).to.equal(2);
        expect(result.clearCount).to.equal(0);
    });
    after(async () => {
        await page.close();
        await browser.close();
        server.close();
    });
});
//# sourceMappingURL=ClipPlaneTool.spec.js.map