import { compareScreenshots, createPage, initApiForTesting, launchBrowser, launchServer, waitForModelsToFullyRender, } from "@technology/web3d/dist/esnext/Helpers/test-utils.js";
import { Color, Quaternion, Vector3 } from "three";
import { expect } from "chai";
describe("TrimbimVisual", () => {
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
    it("trimbim.html", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim.html');
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim.png", page);
    });
    it("Trimbim object states", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim.html');
        await waitForModelsToFullyRender(page);
        const modelId = "../../../demo/Full_structural.trb";
        const colors = await page.evaluate(async (modelId) => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.selection.set(modelId, [14445]);
            const model = viewer.getModel(modelId);
            const materialsBefore = (await model.getCustomMaterials([14724]));
            await model.setCustomMaterial([14724], { color: new Color(0xff0000) });
            const colorAfter = (await model.getCustomMaterials([14724]))[0].color;
            const materialsWithNoGeometry = (await model.getCustomMaterials([14822]));
            await model.setVisibility([14008], false);
            const customMaterialIds = await model.getCustomMaterialEntityIds();
            return { materialsBefore, colorAfter, materialsWithNoGeometry, customMaterialIds };
        }, modelId);
        expect(colors).eql({ materialsBefore: [null], colorAfter: { r: 1, g: 0, b: 0, isColor: true }, materialsWithNoGeometry: [null], customMaterialIds: [14724] });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-states.png", page);
        const resetMaterials = await page.evaluate(async (modelId) => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.selection.clear();
            const model = viewer.getModel(modelId);
            await model.resetCustomMaterials();
            const resetMaterials = (await viewer.getModel(modelId).getCustomMaterials([14724]));
            await model.resetVisibility();
            return resetMaterials;
        }, modelId);
        expect(resetMaterials).eql([null]);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim.png", page);
    });
    it("Trimbim change all states", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim.html');
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            // undefined entityIds means change all model entities which have instance attached
            await model.setVisibility(undefined, false);
            await model.setVisibility(undefined, true);
            await model.setCustomMaterial(undefined, { color: new Color(0xffaa22) });
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-states-all.png", page);
    });
    it("Trimbim hierarchical states", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        const data = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const modelId = "test_models/HierachySample02.skp.trb";
            const model = await viewer.load(modelId);
            // materials will be merged
            await model.setCustomMaterial([10], { color: new Color(0xff0000) });
            await model.setCustomMaterial([10], { opacity: 0.5 });
            await model.setVisibility([2], false);
            viewer.selection.set(modelId, [1]);
            const roots = await model.getHierarchyParents([10]);
            const directChildren = await model.getHierarchyChildren([1]);
            const children = await model.getHierarchyChildren([1], undefined, true);
            return { roots, directChildren, children };
        });
        expect(data).eql({
            roots: [9],
            directChildren: [2, 6],
            children: [2, 3, 4, 5, 6, 7, 8]
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-states-hierarchy.png", page);
    });
    it("Trimbim self visibility", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        const data = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const modelId = "test_models/HierachySample02.skp.trb";
            const model = await viewer.load(modelId);
            // Children are also hidden
            await model.setVisibility([1], false);
            // Children are visible
            await model.setSelfVisibility([9], false);
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-self-visibility.png", page);
    });
    it("Trimbim object visibility with texture", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        const modelId = "test_models/draped-wms.trb";
        await page.evaluate(async (modelId) => {
            const viewer = document.querySelector("web3d-viewer");
            const model = await viewer.load(modelId);
            await model.setVisibility([0], false);
            await model.setVisibility([0], true);
        }, modelId);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-states-textured.png", page);
    });
    it("Trimbim ghost mode", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim.html');
        await waitForModelsToFullyRender(page);
        const modelId = "../../../demo/Full_structural.trb";
        const entities = [14008, 14724];
        await page.evaluate(async (modelId, entities) => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModel(modelId);
            // Hide
            await model.setVisibility(entities, false);
            // Make ghost, Trimble Connect style
            const ids = await model.getVisibleEntityIds(false);
            await model.setPickPriority(ids, 2 /* TrimbimPickPriority.NO_PICK */);
            await model.setCustomMaterial(ids, { opacity: 0.2 });
            await model.setVisibility(ids, true);
        }, modelId, entities);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-ghost.png", page);
        await page.evaluate(async (modelId, entities) => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModel(modelId);
            // Reset ghost, Trimble Connect style
            const ids = await model.getEntityIdsByPickPriority(2);
            await model.resetPickPriority();
            await model.setCustomMaterial(ids, { opacity: 1 });
            await model.setVisibility(ids, false);
            // Show
            await model.setVisibility(entities, true);
        }, modelId, entities);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim.png", page);
        // Repeat with GPU mem geometry cache turned off (will require rebuilding geometry)
        await page.evaluate(async (modelId, entities) => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.plugins.trimbim.settings.gpuMemoryUsage = 0;
            const model = viewer.getModel(modelId);
            await model.updateCamera();
            // Hide
            await model.setVisibility(entities, false);
            // Make ghost, Trimble Connect style
            const ids = await model.getVisibleEntityIds(false);
            await model.setPickPriority(ids, 2 /* TrimbimPickPriority.NO_PICK */);
            await model.setCustomMaterial(ids, { opacity: 0.2 });
            await model.setVisibility(ids, true);
        }, modelId, entities);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-ghost.png", page);
    });
    it("Trimbim area selection", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim.html');
        await waitForModelsToFullyRender(page);
        await areaSelection(page, 0, 0, 800, 600);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-selection.png", page);
        await areaSelection(page, 0, 0, 400, 600);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-selection-contain.png", page);
        await areaSelection(page, 400, 0, 0, 600);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-selection-intersect.png", page);
        await areaSelection(page, 0, 0, 800, 600);
        await waitForModelsToFullyRender(page);
        let selection = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const plugin = viewer.plugins.icons;
            await plugin.add({ position: new Vector3(1000000050, 1000000000, 1000000040), iconPath: "../../../demo/images/todo.png", size: 100, id: 0 });
            return viewer.selection.values().next().value;
        });
        expect(selection.length).eql(14822);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-selection-icon.png", page);
        selection = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            await viewer.unload("../../../demo/Full_structural.trb");
            return viewer.selection.values().next().value;
        });
        expect(selection).undefined;
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-selection-unload.png", page);
    });
    it("Trimbim get layers", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        const layers = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const modelId = "../../../demo/Full_structural.trb";
            await viewer.load(modelId);
            return await viewer.getModel(modelId).getLayers();
        });
        expect(layers).to.deep.equal(["TS_1 REFERENCE MODELS",
            "TS_140 GRADE BEAM",
            "TS_281 EMBED EP-2",
            "TS_280 EMBED EP-1",
            "TS_282 EMBED EP-3",
            "TS_210 STEEL BEAMS",
            "TS_285 EMBED EP-6",
            "TS_284 EMBED EP-5",
            "TS_283 EMBED EP-4",
            "TS_286 EMBED EP-7",
            "TS_250 COMPOSITE SLAB",
            "TS_130 FOUNDATION WALL/PILASTERS",
            "TS_150 SLAB ON GRADE",
            "TS_100 FOOTINGS",
            "TS_240 STEEL DECK",
            "TS_190 CONCRETE STAIRS",
            "TS_220 VERTICAL BRACING",
            "TS_200 STEEL COLUMNS",
            "TS_120 PIER CAPS",
            "TS_170 CORE WALLS",
            "TS_260 MECHANICAL SLAB", "Grid"
        ]);
    });
    it("Trimbim hide layer, show entity", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const modelId = "../../../demo/Full_structural.trb";
            await viewer.load(modelId);
            await viewer.getModel(modelId).setLayerVisibility("TS_1 REFERENCE MODELS", false);
            await viewer.getModel(modelId).setVisibility([14720], true);
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-layers.png", page);
    });
    it("Trimbim show layer, hide entity", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const modelId = "../../../demo/Full_structural.trb";
            await viewer.load(modelId);
            const model = viewer.getModel(modelId);
            await model.setLayerVisibility("TS_1 REFERENCE MODELS", true);
            await model.setVisibility([14720], false);
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-show-layer-hide-entity.png", page);
    });
    it("Trimbim hide layer, hide entity", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const modelId = "../../../demo/Full_structural.trb";
            await viewer.load(modelId);
            await viewer.getModel(modelId).setLayerVisibility("TS_1 REFERENCE MODELS", false);
            await viewer.getModel(modelId).setVisibility([14720], false);
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-layers.png", page);
    });
    it("Trimbim show layer, show entity", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const modelId = "../../../demo/Full_structural.trb";
            await viewer.load(modelId);
            await viewer.getModel(modelId).setLayerVisibility("TS_1 REFERENCE MODELS", true);
            await viewer.getModel(modelId).setVisibility([14720], true);
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim.png", page);
    });
    it("Grid", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("web3d-viewer");
            return viewers.length !== 0;
        });
        const result = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = await viewer.load("test_models/grid.trb");
            const gridIdsByClass = await model.findEntitiesByClass("IFCGRID");
            const gridIdsByGeometry = await model.findEntitiesByGeometryType(9 /*TrimbimGeometryType.GridLineContainer*/);
            const tags = await model.getGridTags(gridIdsByClass[0]);
            return { gridIdsByClass, gridIdsByGeometry, tags };
        });
        expect(result).eql({
            gridIdsByClass: [22, 23, 24, 25],
            gridIdsByGeometry: [22, 23, 24, 25],
            tags: ['A', 'B', 'C', 'D', 'E', '1', '2', '3', '4', '5', '6']
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/test_models/grid-all.png", page, 0.28);
        const showGrids = async (gridEntityIds) => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModel("test_models/grid.trb");
            const entityIds = await model.findEntitiesByClass("IFCGRID");
            await model.setVisibility(entityIds, false);
            await model.setVisibility(gridEntityIds, true);
        };
        await page.evaluate(showGrids, []);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/test_models/grid-off.png", page);
        await page.evaluate(showGrids, [25]);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/test_models/grid.png", page, 0.14);
    });
    it("Grid with broken material", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("web3d-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            await viewer.load("test_models/grid-material.trb");
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/test_models/grid-material.png", page, 1.0);
    });
    it("Grid with zero point offset", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("web3d-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            await viewer.load("test_models/grid-position.trb");
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/test_models/grid-position.png", page, 0.3);
    });
    it("Grid with arcs", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("web3d-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            await viewer.load("test_models/grid-arcs.trb");
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/test_models/grid-arcs.png", page);
    });
    it("Transparent texture", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("web3d-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            await viewer.load("test_models/transparent-texture.trb");
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/test_models/transparent-texture.png", page, 0.16);
    });
    it("Models", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("web3d-viewer");
            return viewers.length !== 0;
        });
        const testFiles = ["0.25x0.25meter-symbol", "draped-wms", "symbol_objects", "SweptDiskSolidContainer", "point_object", "symbol_objects_mixed_screen_world_units", "dwg", "rebars",
            "RoadMarkingArrowMultiSurface", "lightpole-and-0.25x0.25-symbol", "point_objects", "textured_surface_object", "ex-terrain-surface-ifcalignment1x1", "alignment", "alignment-nospans",
            "grid_repeating3x2", "transparent_cube", "SweptDiskSolid_spiral_500", "complex-brep", "empty-brep", "Problematic-part", "grid2"
        ];
        for (const file of testFiles) {
            console.log(file);
            await page.evaluate(async (f) => {
                const viewer = document.querySelector("web3d-viewer");
                viewer.settings.animationTime = 0;
                const plugin = viewer.plugins.trimbim;
                while (plugin.getModels().length > 0)
                    await viewer.unload(plugin.getModels()[0].modelId);
                await viewer.load(`test_models/${f}.trb`);
            }, file);
            await waitForModelsToFullyRender(page);
            await compareScreenshots(`packages/web3d-plugin-trimbim/test/test_models/${file}.png`, page, file.includes("grid") ? 0.05 : 0);
        }
    });
    it("Trimbim generation", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim-generator.html');
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-generator.png", page, 0.76);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.settings.globalOpacity = 0.2;
        });
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-generator-transparent.png", page, 0.76);
        await areaSelection(page, 0, 0, 800, 600);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-generator-transparent-selected.png", page, 0.76);
    });
    it("Trimbim editing", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim-editing.html');
        await initApiForTesting(page);
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const detail = {
                modelId: viewer.getModels()[0].modelId,
                id: 11
            };
            // @ts-ignore
            window.api.eventDispatcher.picked(detail);
        });
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-editing.png", page);
    });
    it("Trimbim identifier calculation", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim-identifier.html');
        await waitForModelsToFullyRender(page);
        const data = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            // @ts-ignore
            const builder = window.builder;
            const entityIds = [98];
            const entities = await model.getEntities(entityIds);
            const boundingBoxes = await model.getUntransformedBoundingBoxes(entityIds);
            const nonPersistentId = builder.tryGetNonPersistentIdentifier(entities[0], boundingBoxes[0]);
            // @ts-ignore
            const resolver = window.resolver;
            const resolvedEntityId = resolver.tryGetEntityFromNonPersistentIdentifier("GWdvfcKrFUHOk5mZLSpWQZSZmZmZmQFAGU/BNcerFUFmLTObLSpWQZSZmQHE7ANA");
            return { nonPersistentId, resolvedEntityId };
        });
        expect(data).eql({
            nonPersistentId: "GWdvfcKrFUHOk5mZLSpWQZSZmZmZmQFAGU/BNcerFUFmLTObLSpWQZSZmQHE7ANA",
            resolvedEntityId: [98]
        });
    });
    it("Trimbim text", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim-text.html');
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-text.png", page, 2.19);
    });
    it("Trimbim text atlas", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim-text-stress.html');
        await waitForModelsToFullyRender(page, 1, 600000);
        await page.evaluate(async () => {
            const pointNumberSeletorElem = document.getElementById('pointNumber');
            pointNumberSeletorElem.value = "50000";
            pointNumberSeletorElem.onchange(undefined);
        });
        await waitForModelsToFullyRender(page, 1, 600000);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-text-stress.png", page, 1.11);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            await model._setSelection([...(new Array(100)).keys(), 10000, 20000, 30000, 40000, 49000, 49997, 49998, 49999]);
        });
        await waitForModelsToFullyRender(page, 1, 600000);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-text-stress-selected.png", page, 1.72);
    }).timeout(600000);
    it("Model can be loaded from SharedArrayBuffer", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const array = new Uint8Array(await (await fetch("../../../packages/web3d-plugin-trimbim/test/test_models/grid.trb")).arrayBuffer());
            const sharedArray = new Uint8Array(new SharedArrayBuffer(array.byteLength));
            sharedArray.set(array, 0);
            await viewer.load(sharedArray.buffer, { modelId: "model.trb", });
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/test_models/grid-all.png", page);
    });
    it("trimbim-sharedbuffer.html", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-trimbim/demo/trimbim-sharedbuffer.html');
        await waitForModelsToFullyRender(page, 2);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/trimbim-sharedbuffer.png", page, 0.01);
    });
    it("Surface smoothing", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-trimbim/test/test.html");
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.camera.position = new Vector3(53.017246955663836, -2.0521595959797394, 9.19930584781916);
            viewer.camera.quaternion = new Quaternion(0.5504566414272449, 0.2280066063775085, 0.30734280023279886, 0.7419911566197479);
            await viewer.load("../../../demo/tekla.trb", { fitToView: false });
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/surface-smoothing-on.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.plugins.trimbim.settings.surfaceSmoothing = false;
            await viewer.unload("../../../demo/tekla.trb", { fitToView: false });
            await viewer.load("../../../demo/tekla.trb", { fitToView: false });
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-trimbim/test/surface-smoothing-off.png", page);
    });
    after(async () => {
        await browser.close();
        server.close();
    });
});
async function areaSelection(page, x1, y1, x2, y2) {
    const selectionSize = await page.evaluate(async (x1, y1, x2, y2) => {
        const viewer = document.querySelector("web3d-viewer");
        const areaSelection = viewer.tools.areaSelection;
        const event = { originalEvent: new MouseEvent("mouseup"), x: x1, y: y1 };
        const selectionSize = viewer.selection.values().next().value?.length;
        // @ts-ignore
        await areaSelection._downCallback(event);
        event.x = x2;
        event.y = y2;
        // @ts-ignore
        await areaSelection._moveCallback(event);
        // @ts-ignore
        await areaSelection._upCallback(event);
        return selectionSize;
    }, x1, y1, x2, y2);
    await page.waitForFunction((selectionSize) => {
        const viewer = document.querySelector("web3d-viewer");
        return viewer.selection.values().next().value?.length !== selectionSize;
    }, undefined, selectionSize);
}
//# sourceMappingURL=TrimbimVisual.spec.js.map