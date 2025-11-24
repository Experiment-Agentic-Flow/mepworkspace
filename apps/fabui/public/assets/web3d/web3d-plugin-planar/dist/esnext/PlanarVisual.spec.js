import { Vector2 } from "three";
import { compareScreenshots, createPage, launchBrowser, launchServer, waitForModelsToFullyRender, waitForTimeout } from "@technology/web3d/dist/esnext/Helpers/test-utils.js";
describe("PlanarVisual", () => {
    let server;
    let browser;
    let page;
    before(async () => {
        server = launchServer();
        browser = await launchBrowser();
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
    // Helper functions for mouse interactions
    const sendMouseWheelEvent = async (page, deltaY, position) => {
        await page.evaluate((deltaY, position) => {
            const viewer = document.querySelector('web3d-viewer');
            const rect = viewer.getBoundingClientRect();
            const shadow = viewer.shadowRoot;
            const canvas = shadow.querySelector('canvas');
            const wheelEvent = new WheelEvent('wheel', {
                bubbles: true,
                cancelable: true,
                view: window,
                clientX: rect.left + (position ? position.x : rect.width / 2),
                clientY: rect.top + (position ? position.y : rect.height / 2),
                deltaY: deltaY,
                deltaMode: WheelEvent.DOM_DELTA_PIXEL
            });
            canvas.dispatchEvent(wheelEvent);
        }, deltaY, position);
    };
    const sendDragEvent = async (page, startPos, endPos) => {
        await page.mouse.move(startPos.x, startPos.y);
        await page.mouse.down({ button: 'left' });
        await waitForTimeout(page, 50);
        await page.mouse.move(endPos.x, endPos.y);
        await waitForTimeout(page, 50);
        await page.mouse.up({ button: 'left' });
    };
    const getViewerCenter = async (page) => {
        const center = await page.evaluate(() => {
            const viewer = document.querySelector('web3d-viewer');
            const rect = viewer.getBoundingClientRect();
            return { x: rect.width / 2, y: rect.height / 2 };
        });
        return new Vector2(center.x, center.y);
    };
    it("planar.html", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-planar/demo/planar.html");
        await waitForModelsToFullyRender(page, 1);
        await compareScreenshots("packages/web3d-plugin-planar/test/planar.png", page);
    });
    it("planar combined zoom and pan", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-planar/demo/planar.html");
        await waitForModelsToFullyRender(page, 1);
        const center = await getViewerCenter(page);
        // First zoom in at top-left
        const topLeft = new Vector2(center.x * 0.7, center.y * 0.7);
        await sendMouseWheelEvent(page, -250, topLeft);
        await waitForTimeout(page, 50);
        // Then pan to bottom-right
        const startPos = new Vector2(center.x, center.y);
        const endPos = new Vector2(center.x + 80, center.y + 80);
        await sendDragEvent(page, startPos, endPos);
        await waitForTimeout(page, 100);
        await compareScreenshots("packages/web3d-plugin-planar/test/planar-zoom-pan-combined.png", page);
    });
    after(async () => {
        await browser.close();
        server.close();
    });
});
//# sourceMappingURL=PlanarVisual.spec.js.map