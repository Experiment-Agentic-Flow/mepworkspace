import { createPage, eventually, initApiForTesting, launchBrowser, launchServer, waitForModelsToFullyRender, } from "../Helpers/test-utils.js";
import { expect } from "chai";
describe("Cursor3D", () => {
    let server;
    let browser;
    let page;
    before(async () => {
        server = launchServer();
        browser = await launchBrowser();
        page = await createPage(browser, () => { });
        await page.goto('http://localhost:4001/demo/tools.html');
        await initApiForTesting(page);
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            window.onCursorUpdateCalls = 0;
            window.onCursorUpdate = () => { window.onCursorUpdateCalls++; };
            window.onMouseMoveCalls = 0;
            window.onMouseMove = () => { window.onMouseMoveCalls++; };
        });
    });
    it("Multiple calls to subscribe result in single subscription", async () => {
        await page.evaluate(async () => {
            const api = window.api;
            api.inputHandler.pointerMove$.subscribe(window.onMouseMove);
            api.cursor.subscribe(window.onCursorUpdate);
            api.cursor.subscribe(window.onCursorUpdate);
        });
        await page.mouse.move(0, 0);
        await eventually(page, async () => {
            const calls = await page.evaluate(() => window.onMouseMoveCalls);
            expect(calls).to.equal(1);
        });
        expect(await page.evaluate(() => window.onCursorUpdateCalls)).to.equal(1);
    });
    after(async () => {
        await page.close();
        await browser.close();
        server.close();
    });
});
//# sourceMappingURL=Cursor3D.spec.js.map