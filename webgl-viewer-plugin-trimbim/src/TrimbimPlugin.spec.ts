import {Browser, Page} from "puppeteer";
import {Server} from "http";
import {WebglViewer} from "@technology/webgl-viewer/dist/esnext/WebglViewer";
import {
    createPage,
    launchBrowser,
    launchServer,
    waitForModelToBuild
} from "@technology/webgl-viewer/dist/esnext/DemosVisual.spec";
import {TrimbimPlugin} from "./TrimbimPlugin";
import {expect} from "chai";
import {AggregationOperator, PropertyType} from "./common";
import * as fs from "fs";
import {TrimbimModel} from "./Model/TrimbimModel";
import {HierarchySelection} from "./Extras/HierarchySelection";
import {SelectionTool} from "@technology/webgl-viewer/dist/esnext/Tools/SelectionTool";

describe("TrimbimPlugin", () => {
    let server: Server;
    let browser: Browser;
    let page: Page;

    before(function (done: (error?: Error) => void) {
        this.timeout(10000);

        server = launchServer();
        (async () => {
            browser = await launchBrowser();
            page = await createPage(browser, done);
            await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim.html');
            await waitForModelToBuild(page);
            done();
        })();
    });

    it("Entities can be retrieved by Ids", async () => {
        const entities = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            return await viewer.getModel<TrimbimModel>("../../../demo/Full_structural.trb").getEntities([14724]);
        });
        expect(entities.length).to.equal(1);
        expect(entities[0].id).to.equal(14724);
        expect(entities[0].class).to.equal("IFCSLAB");
    });

    it("Properties can be aggregated", async () => {
        const aggregations = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const entityIds = [5738, 5765, 5626, 3686, 5764, 3687, 12831, 350, 543, 11619, 12145, 173, 12934, 13121, 12833, 13545, 13122, 14131, 3489, 4648, 3545, 1336, 1338, 6048, 328, 12832, 6050, 11520, 6051];
            const aggr = [
                {operator: AggregationOperator.SUM, propertySetName: "CalculatedGeometryValues", propertyName: "Area"},
                {operator: AggregationOperator.SHARED, propertySetName: "CalculatedGeometryValues", propertyName: "Area"},
                {operator: AggregationOperator.SHARED, propertySetName: "CalculatedGeometryValues", propertyName: "IsSolid"}
            ];
            return await viewer.getModel<TrimbimModel>("../../../demo/Full_structural.trb").aggregateProperties(entityIds, aggr);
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

    it("Find by property", async () => {
        const results = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModels()[0] as TrimbimModel
            const bothUndefined = (await model.findEntitiesByProperty(undefined, undefined)).length;
            const valueString = (await model.findEntitiesByProperty(undefined, "MISCELLANEOUS/Misc_Undefined")).length;
            const valueNumber = (await model.findEntitiesByProperty("Tekla Quantity.Net weight", 0)).length;
            const valueRegExp = (await model.findEntitiesByProperty(undefined, /MISCELLANEOUS/)).length;

            const nameString = (await model.findEntitiesByProperty("IfcMaterial.Material", undefined)).length;
            const nameRegExp = (await model.findEntitiesByProperty(/IfcMaterial/, undefined)).length;

            const nameStringValueRegExp = (await model.findEntitiesByProperty("IfcMaterial.Material", /MISCELLANEOUS/)).length;
            const nameRegExpValueRegExp = (await model.findEntitiesByProperty(/IfcMaterial/, /MISCELLANEOUS/)).length;
            const nothingFound = (await model.findEntitiesByProperty("NONE", "NONE")).length;

            return {bothUndefined, valueString, valueNumber, valueRegExp, nameString, nameRegExp, nameStringValueRegExp, nameRegExpValueRegExp, nothingFound}
        });
        expect(results).to.eql({
            "bothUndefined": 14822,
            "nameRegExp": 14822,
            "nameRegExpValueRegExp": 2174,
            "nameString": 14822,
            "nameStringValueRegExp": 2174,
            "nothingFound": 0,
            "valueNumber": 2231,
            "valueRegExp": 2174,
            "valueString": 2157
        });
    });

    it("Find by geometryType", async () => {
        const results = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModels()[0] as TrimbimModel;
            const brepLength = (await model.findEntitiesByGeometryType(1 /*TrimbimGeometryType.BRep*/)).length;
            const triangleMeshLength = (await model.findEntitiesByGeometryType(2 /*TrimbimGeometryType.TriangleMesh*/)).length;
            return {brepLength, triangleMeshLength};
        });
        expect(results).to.eql({
            "brepLength": 14822,
            "triangleMeshLength": 0
        });
    });

    it("Find by entityClass", async () => {
        const results = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModels()[0] as TrimbimModel;
            const entitiesLength = await model.getEntitiesLength();
            const columnLength = (await model.findEntitiesByClass("IFCCOLUMN")).length;
            return {entitiesLength, columnLength};
        });
        expect(results).to.eql({
            "columnLength": 273,
            "entitiesLength": 14826
        });
    });

    it("Find by layer", async () => {
        const results = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModels()[0] as TrimbimModel;
            const referenceLength = (await model.findEntitiesByLayer("TS_1 REFERENCE MODELS")).length;
            const columnsLength = (await model.findEntitiesByLayer("TS_200 STEEL COLUMNS")).length;
            return {columnsLength, referenceLength};
        });
        expect(results).to.eql({
            "columnsLength": 144,
            "referenceLength": 12007
        });
    });

    it("Hierarchy selection", async () => {
        const orphanSelectionIds = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            // @ts-ignore
            const hs = window.hierarchySelection as HierarchySelection;
            hs.enabled = true;
            const tool = viewer.tools.selection as SelectionTool;
            const model = viewer.getModels()[0];
            return await tool.onChange(model.modelId, [14720]);
        });
        expect(orphanSelectionIds).to.eql([14720]);

        const rootSlectionIds = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            await viewer.unload(viewer.getModels()[0].modelId);
            const model = await viewer.load("../../../packages/webgl-viewer-plugin-trimbim/test/test_models/HierachySample02.skp.trb");
            const tool = viewer.tools.selection as SelectionTool;
            return await tool.onChange(model.modelId, [8, 16]);
        });
        expect(rootSlectionIds).to.eql([1, 9]);

        const areaSelection = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModels()[0] as TrimbimModel;
            // @ts-ignore
            const hs = window.hierarchySelection as HierarchySelection;
            // @ts-ignore
            const containedParents = await hs.selectHierarchy(model, [8], true);
            // @ts-ignore
            const touchedParents = await hs.selectHierarchy(model, [8], false);
            return {containedParents, touchedParents};
        });
        expect(areaSelection).to.eql({containedParents: [], touchedParents: [1]});

        const assemblyIds = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            await viewer.unload(viewer.getModels()[0].modelId);
            const model = await viewer.load("../../../packages/webgl-viewer-plugin-trimbim/test/test_models/Assemblies.trb");
            // @ts-ignore
            const hs = window.hierarchySelection as HierarchySelection;
            hs.hierarchyType = 4; //HierarchyType.ElementAssembly;
            // @ts-ignore
            return await hs.selectHierarchy(model, [11, 2, 9, 8], true);
        });
        expect(assemblyIds).to.eql([25]);
    });

    it("Viewer state is cleared after model loading error", async () => {
        const page = await browser.newPage();
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        const modelIds = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            try {
                await viewer.load("../../../packages/webgl-viewer-plugin-trimbim/test/test_models/broken.trb");
            }
            catch {
                await viewer.load("../../../packages/webgl-viewer-plugin-trimbim/test/test_models/draped-wms.trb");
                return viewer.getModels().map(m => m.name);
            }
            throw new Error("Model loading should fail");
        });
        expect(modelIds.length).to.equal(1);
        expect(modelIds[0]).to.equal("../../../packages/webgl-viewer-plugin-trimbim/test/test_models/draped-wms.trb");
    });

    it("TrimbimWorker build does not include whole threejs code", async () => {
        const content = fs.readFileSync("./packages/webgl-viewer-plugin-trimbim/dist/workers/TrimbimWorker.js");
        expect(content.includes("WebGLRenderer")).to.be.false;
    });

    after(async () => {
        await page.close();
        await browser.close();
        server.close();
    });
});
