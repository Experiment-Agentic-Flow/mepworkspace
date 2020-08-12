import * as puppeteerModule from "puppeteer";
import {Browser, Page} from "puppeteer";
import {createServer} from "http-server";
import {Server} from "http";
import {WebglViewer} from "@technology/webgl-viewer/dist/esnext/Viewer/WebglViewer";
import {createPage, waitForModelToBuild} from "@technology/webgl-viewer/dist/esnext/DemosVisual.spec";
import {TrimbimPlugin} from "./TrimbimPlugin";
import {expect} from "chai";
import { AggregationOperator, PropertyType } from "./interfaces";
import * as fs from "fs";
// @ts-ignore puppeteer is built for commonjs modules
const puppeteer = puppeteerModule.default;

describe("TrimbimPlugin", () => {
    let server: Server;
    let browser: Browser;
    let page: Page;

    before(function (done: (error?: Error) => void) {
        this.timeout(10000);

        server = createServer({ root: "./" }) as Server;
        server.listen(4001);
        (async () => {
            browser = await puppeteer.launch({args: ['--no-sandbox']}) as Browser;
            page = await createPage(browser, done);
            await page.goto('http://localhost:4001/packages/TrimbimPlugin/demo/trimbim.html');
            await waitForModelToBuild(page);
            done();
        })();
    });

    it("Entities can be retrieved by Ids", async () => {
        const entities = await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            const plugin = viewer.plugins.trimbim as TrimbimPlugin;
            return await plugin.getModel("../../../demo/Full_structural.trb").getEntities([14724]);
        });
        expect(entities.length).to.equal(1);
        expect(entities[0].id).to.equal(14724);
        expect(entities[0].class).to.equal("IFCSLAB");
    });

    it("Properties can be aggregated", async () => {
        const aggregations = await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            const plugin = viewer.plugins.trimbim as TrimbimPlugin;
            const entityIds = [5738, 5765, 5626, 3686, 5764, 3687, 12831, 350, 543, 11619, 12145, 173, 12934, 13121, 12833, 13545, 13122, 14131, 3489, 4648, 3545, 1336, 1338, 6048, 328, 12832, 6050, 11520, 6051];
            const aggr = [
                {operator: AggregationOperator.SUM, propertySetName: "CalculatedGeometryValues", propertyName: "Area"},
                {operator: AggregationOperator.SHARED, propertySetName: "CalculatedGeometryValues", propertyName: "Area"},
                {operator: AggregationOperator.SHARED, propertySetName: "CalculatedGeometryValues", propertyName: "IsSolid"}
            ];
            return await plugin.getModel("../../../demo/Full_structural.trb").aggregateProperties(entityIds, aggr);
        });
        expect(aggregations.length).to.equal(3);

        expect(aggregations[0].value).to.approximately(86.921, 0.001);
        expect(aggregations[0].type).to.equal(PropertyType.AreaMeasure);
        expect(aggregations[0].propertyName).to.equal("Area");

        expect(aggregations[1].value).to.be.null;
        expect(aggregations[1].type).to.equal(PropertyType.AreaMeasure);
        expect(aggregations[1].propertyName).to.equal("Area");

        expect(aggregations[2].value).to.equal(1);
        expect(aggregations[2].type).to.equal(PropertyType.Boolean);
        expect(aggregations[2].propertyName).to.equal("IsSolid");
    });

    it("Viewer state is cleared after model loading error", async () => {
        const page = await browser.newPage();
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/test/test.html');
        const modelIds = await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            try {
                await viewer.load("../../../packages/TrimbimPlugin/test/test_models/broken.trb");
            }
            catch {
                await viewer.load("../../../packages/TrimbimPlugin/test/test_models/draped-wms.trb");
                const plugin = viewer.plugins.trimbim as TrimbimPlugin;
                return plugin.getModelIds();
            }
            throw new Error("Model loading should fail");
        });
        expect(modelIds.length).to.equal(1);
        expect(modelIds[0]).to.equal("../../../packages/TrimbimPlugin/test/test_models/draped-wms.trb");
    });

    it("ThreadWorker build does not include whole threejs code", async () => {
        const content = fs.readFileSync("./packages/TrimbimPlugin/dist/workers/threadworker.min.js");
        expect(content.includes("WebGLRenderer")).to.be.false;
    });

    after(async () => {
        await page.close();
        await browser.close();
        server.close();
    });
});
