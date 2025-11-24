import { createPage, initApiForTesting, launchBrowser, launchServer, waitForModelsToFullyRender, } from "../Helpers/test-utils.js";
import { expect } from "chai";
import { Quaternion, Vector3 } from "three";
describe("ClipBoxTool", () => {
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
    it("ClipBox clear", async () => {
        const page = await createPage(browser, () => { });
        await page.goto("http://localhost:4001/demo/clipping.html");
        const result = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            let addCount = 0;
            viewer.addEventListener("clipboxadded" /* ClipPlaneEventName.BoxAdded */, () => addCount++);
            let removeCount = 0;
            viewer.addEventListener("clipboxremoved" /* ClipPlaneEventName.BoxRemoved */, () => removeCount++);
            const tool = viewer.tools.clipBox;
            tool.add(new Vector3(), new Quaternion(), new Vector3());
            tool.add(new Vector3(), new Quaternion(), new Vector3());
            const model = viewer.getModel("clipPlane");
            const numberAfterAdding = model.root.children.length;
            const getterNumberAfterAdding = tool.getClipBoxes().length;
            tool.clear();
            const numberAfterClearing = model.root.children.length;
            const getterNumberAfterClearing = tool.getClipBoxes().length;
            return { addCount, removeCount, numberAfterAdding, numberAfterClearing, getterNumberAfterAdding, getterNumberAfterClearing };
        });
        // Only one box can exist. If a box is added a second time the original box is updated.
        expect(result.addCount).to.equal(2); // adding box a second time does not increase number of boxes above 1
        expect(result.removeCount).to.equal(1); // only one box to remove
        expect(result.numberAfterAdding).to.equal(1);
        expect(result.getterNumberAfterAdding).to.equal(1);
        expect(result.numberAfterClearing).to.equal(1);
        expect(result.getterNumberAfterClearing).to.equal(0);
    });
    after(async () => {
        await page.close();
        await browser.close();
        server.close();
    });
});
//# sourceMappingURL=ClipBoxTool.spec.js.map