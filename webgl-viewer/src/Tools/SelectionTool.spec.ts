import {Browser, Page} from "puppeteer";
import {Server} from "http";
import {createPage, launchBrowser, launchServer, waitForModelToBuild} from "../DemosVisual.spec";
import {WebglViewer} from "../WebglViewer";
import { expect } from "chai";

describe("SelectionTool", () => {
    let server: Server;
    let browser: Browser;
    let page: Page;

    before((done: (error?: Error) => void) => {
        server = launchServer();
        (async () => {
            browser = await launchBrowser();
            page = await createPage(browser, done);
            await page.goto('http://localhost:4001/demo/tools.html');
            await waitForModelToBuild(page);
            done();
        })();
    });

    it("Entities can be area selected with mouse long click.", async () => {
        const entitiesAreaSelection = [12989, 14468, 14471, 13240, 4018, 9310, 2903, 2875, 2904, 2905, 2804, 2441, 2553, 2300, 4012];
        const selectedEntities = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            // @ts-ignore
            viewer._api.container.dispatchEvent(new MouseEvent("mousedown", { clientX: 450, clientY: 400, button: 0}));
            await new Promise(resolve => setTimeout(resolve, 1100));
            window.dispatchEvent(new MouseEvent("mousemove", { clientX: 400, clientY: 450, button: 0 }));
            // @ts-ignore
            viewer._api.container.dispatchEvent(new MouseEvent("mouseup", {clientX: 500, clientY: 500, button: 0}));
            await new Promise(resolve => setTimeout(resolve, 50));
            return viewer.selection.get("./Full_structural.trb");
        })
        expect(selectedEntities.length).to.equal(15);
        expect(selectedEntities).to.eql(entitiesAreaSelection);
    });

    after(async () => {
        await page.close();
        await browser.close();
        server.close();
    });
});

