import { createPage, initApiForTesting, launchBrowser, launchServer, waitForModelsToFullyRender, } from "../Helpers/test-utils.js";
import { expect } from "chai";
describe("SelectionTool", () => {
    let server;
    let browser;
    let page;
    before((done) => {
        server = launchServer();
        (async () => {
            browser = await launchBrowser();
            page = await createPage(browser, done);
            await page.goto('http://localhost:4001/demo/tools.html');
            await initApiForTesting(page);
            await waitForModelsToFullyRender(page);
            done();
        })();
    });
    it("Entities can be area selected with mouse long click.", async () => {
        const entitiesAreaSelection = [12989, 14468, 4013, 9305, 2798, 2375, 2497, 2799];
        const selectedEntities = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            // @ts-ignore
            window.api.container.dispatchEvent(new MouseEvent("mousedown", { clientX: 480, clientY: 500, button: 0 }));
            await new Promise(resolve => setTimeout(resolve, 1100));
            window.dispatchEvent(new MouseEvent("mousemove", { clientX: 470, clientY: 450, button: 0 }));
            // @ts-ignore
            window.api.container.dispatchEvent(new MouseEvent("mouseup", { clientX: 470, clientY: 450, button: 0 }));
            await new Promise(resolve => setTimeout(resolve, 1000));
            return viewer.selection.get("./Full_structural.trb");
        });
        expect(selectedEntities.length).to.equal(8);
        expect(selectedEntities).to.eql(entitiesAreaSelection);
    });
    after(async () => {
        await page.close();
        await browser.close();
        server.close();
    });
});
//# sourceMappingURL=SelectionTool.spec.js.map