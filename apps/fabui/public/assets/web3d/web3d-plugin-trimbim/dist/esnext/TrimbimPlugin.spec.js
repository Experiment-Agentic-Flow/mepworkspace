import { createPage, launchBrowser, launchServer, waitForModelsToFullyRender } from "@technology/web3d/dist/esnext/Helpers/test-utils.js";
import { expect } from "chai";
import { PropertyType } from "./public-interfaces.js";
import * as fs from "fs";
import { Matrix4, Vector3 } from "three";
describe("TrimbimPlugin", () => {
    let server;
    let browser;
    let page;
    before(function (done) {
        this.timeout(10000);
        server = launchServer();
        (async () => {
            browser = await launchBrowser();
            page = await createPage(browser, done);
            await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim.html');
            await waitForModelsToFullyRender(page);
            done();
        })();
    });
    it("Entities can be retrieved by Ids", async () => {
        const entities = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            return await viewer.getModel("../../../demo/Full_structural.trb").getEntities([14724]);
        });
        expect(entities.length).to.equal(1);
        expect(entities[0].id).to.equal(14724);
        expect(entities[0].class).to.equal("IFCSLAB");
    });
    it("Trimbim rendered with zero geometry cache size", async () => {
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.plugins.trimbim.settings.geometryCacheSize = 0;
            viewer.camera.position = new Vector3(1000000066, 999999996, 1000000045);
        });
        await waitForModelsToFullyRender(page);
    });
    it("Properties can be aggregated", async () => {
        const aggregations = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const entityIds = [5738, 5765, 5626, 3686, 5764, 3687, 12831, 350, 543, 11619, 12145, 173, 12934, 13121, 12833, 13545, 13122, 14131, 3489, 4648, 3545, 1336, 1338, 6048, 328, 12832, 6050, 11520, 6051];
            const aggr = [
                { operator: 0 /* AggregationOperator.SUM */, propertySetName: "CalculatedGeometryValues", propertyName: "Area" },
                { operator: 1 /* AggregationOperator.SHARED */, propertySetName: "CalculatedGeometryValues", propertyName: "Area" },
                { operator: 1 /* AggregationOperator.SHARED */, propertySetName: "CalculatedGeometryValues", propertyName: "IsSolid" }
            ];
            return await viewer.getModel("../../../demo/Full_structural.trb").aggregateProperties(entityIds, aggr);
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
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            const bothUndefined = (await model.findEntitiesByProperty(undefined, undefined, undefined)).length;
            const valueString = (await model.findEntitiesByProperty(undefined, undefined, "MISCELLANEOUS/Misc_Undefined")).length;
            const valueNumber = (await model.findEntitiesByProperty("Tekla Quantity", "Net weight", 0)).length;
            const valueNumberEpsilon = (await model.findEntitiesByProperty("Tekla Quantity", "Net weight", Number.EPSILON / 2)).length;
            const valueBigInt = (await model.findEntitiesByProperty("Tekla Quantity", "Net weight", 0n)).length;
            const valueRegExp = (await model.findEntitiesByProperty(undefined, undefined, /MISCELLANEOUS/)).length;
            const nameString = (await model.findEntitiesByProperty("IfcMaterial", "Material", undefined)).length;
            const nameRegExp = (await model.findEntitiesByProperty(/IfcMaterial/, undefined, undefined)).length;
            const nameStringValueRegExp = (await model.findEntitiesByProperty("IfcMaterial", "Material", /MISCELLANEOUS/)).length;
            const nameRegExpValueRegExp = (await model.findEntitiesByProperty(/IfcMaterial/, undefined, /MISCELLANEOUS/)).length;
            const nothingFound = (await model.findEntitiesByProperty("NONE", "NONE", "NONE")).length;
            return { bothUndefined, valueString, valueNumber, valueNumberEpsilon, valueBigInt, valueRegExp, nameString, nameRegExp, nameStringValueRegExp, nameRegExpValueRegExp, nothingFound };
        });
        expect(results).to.eql({
            "bothUndefined": 14822,
            "nameRegExp": 14822,
            "nameRegExpValueRegExp": 2174,
            "nameString": 14822,
            "nameStringValueRegExp": 2174,
            "nothingFound": 0,
            "valueNumber": 2231,
            "valueNumberEpsilon": 2231,
            "valueBigInt": 0,
            "valueRegExp": 2174,
            "valueString": 2157
        });
    });
    it("Find by geometryType", async () => {
        const results = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            const brepLength = (await model.findEntitiesByGeometryType(1 /*TrimbimGeometryType.BRep*/)).length;
            const triangleMeshLength = (await model.findEntitiesByGeometryType(2 /*TrimbimGeometryType.TriangleMesh*/)).length;
            return { brepLength, triangleMeshLength };
        });
        expect(results).to.eql({
            "brepLength": 14822,
            "triangleMeshLength": 0
        });
    });
    it("Find by entityClass", async () => {
        const results = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            const entitiesLength = await model.getEntitiesLength();
            const columnLength = (await model.findEntitiesByClass("IFCCOLUMN")).length;
            return { entitiesLength, columnLength };
        });
        expect(results).to.eql({
            "columnLength": 273,
            "entitiesLength": 14826
        });
    });
    it("Find by layer", async () => {
        const results = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            const referenceLength = (await model.findEntitiesByLayer("TS_1 REFERENCE MODELS")).length;
            const columnsLength = (await model.findEntitiesByLayer("TS_200 STEEL COLUMNS")).length;
            return { columnsLength, referenceLength };
        });
        expect(results).to.eql({
            "columnsLength": 144,
            "referenceLength": 12007
        });
    });
    it("Hierarchy selection", async () => {
        const orphanSelectionIds = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            // @ts-ignore
            const hs = window.hierarchySelection;
            hs.enabled = true;
            const tool = viewer.tools.selection;
            const model = viewer.getModels()[0];
            return await tool.onChange(model.modelId, [14720]);
        });
        expect(orphanSelectionIds).to.eql([14720]);
        const rootSlectionIds = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            await viewer.unload(viewer.getModels()[0].modelId);
            const model = await viewer.load("../../../packages/web3d-plugin-trimbim/test/test_models/HierachySample02.skp.trb");
            const tool = viewer.tools.selection;
            return await tool.onChange(model.modelId, [8, 16]);
        });
        expect(rootSlectionIds).to.eql([1, 9]);
        const areaSelection = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            // @ts-ignore
            const hs = window.hierarchySelection;
            // @ts-ignore
            const containedParents = await hs.selectHierarchy(model, [8], true);
            // @ts-ignore
            const touchedParents = await hs.selectHierarchy(model, [8], false);
            return { containedParents, touchedParents };
        });
        expect(areaSelection).to.eql({ containedParents: [], touchedParents: [1] });
        const assemblyIds = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            await viewer.unload(viewer.getModels()[0].modelId);
            const model = await viewer.load("../../../packages/web3d-plugin-trimbim/test/test_models/Assemblies.trb");
            // @ts-ignore
            const hs = window.hierarchySelection;
            hs.hierarchyType = 4; //HierarchyType.ElementAssembly;
            // @ts-ignore
            return await hs.selectHierarchy(model, [11, 2, 9, 8], true);
        });
        expect(assemblyIds).to.eql([25]);
    });
    it("Viewer state is cleared after model loading error", async () => {
        const page = await createPage(browser, () => { });
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        const modelIds = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            try {
                await viewer.load("../../../packages/web3d-plugin-trimbim/test/test_models/draped-wms.trb", { testFailure: 0 /* TestFailure.FailOnLoad */ });
            }
            catch {
                await viewer.load("../../../packages/web3d-plugin-trimbim/test/test_models/draped-wms.trb");
                return viewer.getModels().map(m => m.modelId);
            }
            throw new Error("Model loading should fail");
        });
        expect(modelIds.length).to.equal(1);
        expect(modelIds[0]).to.equal("../../../packages/web3d-plugin-trimbim/test/test_models/draped-wms.trb");
    });
    it("Line LODs use visibility masks for performance", async () => {
        const page = await createPage(browser, () => { });
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            await viewer.load("../../../demo/Full_structural.trb");
        });
        await waitForModelsToFullyRender(page);
        const result = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            // @ts-ignore
            const meshLines = model.root.children.filter(o => o.geometry && o.geometry.isMeshLineGeometry);
            return {
                totalCount: meshLines.length,
                // @ts-ignore
                visibilityMaskCount: meshLines.filter(o => o.geometry.hasVisibilityMask).length,
                // @ts-ignore
                trivialGroupsCount: meshLines.filter(o => !o.geometry.groups || o.geometry.groups.length === 0 || o.geometry.groups[0].start === 0 && o.geometry.groups[0].count === Infinity).length,
            };
        });
        expect(!!result);
        expect(result.totalCount).to.be.greaterThan(0); // This model on default settings should show line LODs, at least one batch
        expect(result.totalCount).to.equal(result.visibilityMaskCount); // This model has no line geometry: All line batches are line LODs and those must use visibility mask for performance
        expect(result.totalCount).to.equal(result.trivialGroupsCount); // Line LODs must not use conventional render groups
    });
    it("TrimbimWorker build does not include whole threejs code", async () => {
        const content = fs.readFileSync("./packages/web3d-plugin-trimbim/dist/workers/TrimbimWorker.js");
        expect(content.includes("WebGLRenderer")).to.be.false;
    });
    it("TrimbimPlugin build does not include whole worker code", async () => {
        const content = fs.readFileSync("./packages/web3d-plugin-trimbim/dist/es/index.js");
        expect(content.includes("class GeometryBuilder")).to.be.false;
        expect(content.includes("WorkerTrimbimModel")).to.be.false;
        expect(content.includes("GeometryManager")).to.be.false;
        expect(content.includes("MaterialManager")).to.be.false;
    });
    it("Trimbim models are collideable", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.settings.maxMemoryCache = 50000000; // Collision requires a trimbim cache that is not tiny
            const modelId = "../../../demo/Full_structural.trb";
            const transform = new Matrix4().setPosition(new Vector3(1000, -200, 0)); // Collisions should work also with a transformed model
            await viewer.load(modelId, { transform });
        });
        await waitForModelsToFullyRender(page);
        const results = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            const eyeHeight = 1.7;
            const bodyHeight = 1.8;
            const bodyWidth = 0.5;
            const positions = [
                new Vector3(55.56175115254806, 5.34747479936734, 49.17098712240961), // On roof
                new Vector3(55.56175115254806, 5.34747479936734, 49.17098712240961), // On roof
                new Vector3(55.377576087721, 6.540386905001506, 44.98159999664894), // On intermediate floor
                new Vector3(8.881430293798447, 15.88864177392204, 49.350400000008804), // In front of wall
                new Vector3(8.881430293798447, 15.88864177392204, 49.350400000008804), // In front of wall
                new Vector3(47.449284310498115, 11.063680512103797, 46.63448538085184), // In the air
            ];
            const displacements = [
                new Vector3(0, 0, -0.1),
                new Vector3(0, 0, 0.5),
                new Vector3(0, 0, -0.02),
                new Vector3(0.1, 0, 0),
                new Vector3(0.1, 0, -0.2),
                new Vector3(0, 0, -0.2),
            ];
            const results = [];
            for (let i = 0; i < positions.length; ++i) {
                const collision = {
                    collided: false,
                    normal: new Vector3(),
                    depth: 0,
                };
                positions[i].add(model.root.position);
                positions[i].z -= eyeHeight;
                model.requestCollision(i + 1, positions[i], displacements[i], bodyHeight, bodyWidth);
                let finished = false;
                for (let j = 0; j < 10; ++j) {
                    await new Promise(r => setTimeout(r, 100));
                    if (model.pollCollision(collision) === i + 1) {
                        finished = true;
                        break;
                    }
                }
                results.push({ finished, collision });
            }
            return results;
        });
        // All collisions finished within reasonable time:
        for (const r of results)
            expect(r.finished).to.be.true;
        const EPS = 0.001;
        const collisions = results.map(r => r.collision);
        expect(collisions[0].collided).to.be.true;
        expect(collisions[0].depth).to.approximately(0.1, EPS);
        expect(new Vector3(0, -0.0211, 0.9997).distanceTo(collisions[0].normal)).to.be.lessThan(EPS);
        expect(collisions[1].collided).to.be.false;
        expect(collisions[2].collided).to.be.true;
        expect(collisions[2].depth).to.approximately(0.02, EPS);
        expect(new Vector3(0, 0, 1).distanceTo(collisions[2].normal)).to.be.lessThan(EPS);
        expect(collisions[3].collided).to.be.true;
        expect(collisions[3].depth).to.approximately(0.1, EPS);
        expect(new Vector3(-1, 0, 0).distanceTo(collisions[3].normal)).to.be.lessThan(EPS);
        expect(collisions[4].collided).to.be.true;
        expect(collisions[4].depth).to.approximately(0.2236, EPS);
        expect(new Vector3(-0.4472, 0, 0.8944).distanceTo(collisions[4].normal)).to.be.lessThan(EPS);
        expect(collisions[5].collided).to.be.false;
    });
    after(async () => {
        await page.close();
        await browser.close();
        server.close();
    });
});
//# sourceMappingURL=TrimbimPlugin.spec.js.map