import { Browser, Page } from "puppeteer";
import { Server } from "http";
import { WebglViewer } from "@technology/webgl-viewer/dist/esnext/WebglViewer";
import {
    compareScreenshots,
    createPage, launchBrowser,
    launchServer,
    waitForModelToBuild
} from "@technology/webgl-viewer/dist/esnext/DemosVisual.spec";
import { TrimbimPlugin } from "./TrimbimPlugin";
import { AreaSelectionTool } from "@technology/webgl-viewer/dist/esnext/Tools/AreaSelectionTool";
import { PointerInput } from "@technology/webgl-viewer/dist/esnext/InputHandler";
import { ClipPlaneTool } from "./Tools/ClipPlaneTool";
import {Color, Vector2, Vector3} from "three";
import { expect } from "chai";
import {TrimbimModel} from "./Model/TrimbimModel";
import {PickEventDetail} from "@technology/webgl-viewer/dist/esnext/common";
import {ConnectIdentifierBuilder} from "./Extras/ConnectIdentifier/ConnectIdentifierBuilder";
import {ConnectIdentifierResolver} from "./Extras/ConnectIdentifier/ConnectIdentifierResolver";

describe("TrimbimVisual", () => {

    let server: Server;
    let browser: Browser;
    let page: Page;

    before(async () => {
        server = launchServer();
        browser = await launchBrowser();
    });

    beforeEach((done: (error?: Error) => void) => {
        (async () => {
            page = await createPage(browser, done);
            done();
        })();
    });

    afterEach(async () => {
        await page.close();
    });

    it("trimbim.html", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim.html');
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim.png", page);
    });

    it("Trimbim object states", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim.html');
        await waitForModelToBuild(page);
        const modelId = "../../../demo/Full_structural.trb";
        const colors = await page.evaluate(async (modelId) => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;

            viewer.selection.set(modelId, [14445]);

            const model = viewer.getModel<TrimbimModel>(modelId);
            const materialsBefore = (await model.getCustomMaterials([14724]));
            await model.setCustomMaterial([14724], { color: new Color(0xff0000) });
            const colorAfter = (await model.getCustomMaterials([14724]))[0].color;
            const materialsWithNoGeometry = (await model.getCustomMaterials([14822]));

            await model.setVisibility([14008], false);
            const customMaterialIds = await model.getCustomMaterialEntityIds();

            return {materialsBefore, colorAfter, materialsWithNoGeometry, customMaterialIds};
        }, modelId);
        expect(colors).eql({ materialsBefore: [null], colorAfter: { r: 1, g: 0, b: 0 }, materialsWithNoGeometry: [null], customMaterialIds: [14724] });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-states.png", page);

        const resetMaterials = await page.evaluate(async (modelId) => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;

            viewer.selection.clear();
            const model = viewer.getModel<TrimbimModel>(modelId);
            await model.resetCustomMaterials();
            const resetMaterials = (await viewer.getModel<TrimbimModel>(modelId).getCustomMaterials([14724]));
            await model.resetVisibility();
            return resetMaterials;
        }, modelId);
        expect(resetMaterials).eql([null]);
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim.png", page);
    });

    it("Trimbim change all states", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModels()[0] as TrimbimModel;

            // undefined entityIds means change all model entities which have instance attached
            await model.setVisibility(undefined, false);
            await model.setVisibility(undefined, true);
            await model.setCustomMaterial(undefined, {color: new Color(0xffaa22)});
        });
        await page.waitForTimeout(200);
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-states-all.png", page);
    });

    it("Trimbim hierarchical states", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        const data = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const modelId = "test_models/HierachySample02.skp.trb";
            const model = await viewer.load(modelId) as TrimbimModel;
            // materials will be merged
            await model.setCustomMaterial([10], {color: new Color(0xff0000)});
            await model.setCustomMaterial([10], {opacity: 0.5});
            await model.setVisibility([2], false);
            viewer.selection.set(modelId, [1]);
            const roots = await model.getHierarchyParents([10]);
            const directChildren = await model.getHierarchyChildren([1]);
            const children = await model.getHierarchyChildren([1], true);
            return {roots, directChildren, children}
        });
        expect(data).eql({
            roots: [9],
            directChildren: [2, 6],
            children: [2, 3, 4, 5, 6, 7, 8]
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-states-hierarchy.png", page);
    });

    it("Trimbim object visibility with texture", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        const modelId = "test_models/draped-wms.trb";
        await page.evaluate(async (modelId) => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = await viewer.load(modelId) as TrimbimModel;
            await model.setVisibility([0], false);
            await model.setVisibility([0], true);
        }, modelId);
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-states-textured.png", page);
    });

    it("Trimbim ghost mode", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim.html');
        await waitForModelToBuild(page);
        const modelId = "../../../demo/Full_structural.trb";
        const entities = [14008, 14724];

        await page.evaluate(async (modelId: string, entities: number[]) => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModel<TrimbimModel>(modelId);

            // Hide
            await model.setVisibility(entities, false);

            // Make ghost, Trimble Connect style
            const ids = await model.getVisibleEntityIds(false);
            await model.setPickPriority(ids, 2 /* TrimbimPickPriority.NO_PICK */);
            await model.setCustomMaterial(ids, { opacity: 0.2 });
            await model.setVisibility(ids, true);
        }, modelId, entities);

        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-ghost.png", page);

        await page.evaluate(async (modelId: string, entities: number[]) => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModel<TrimbimModel>(modelId);

            // Reset ghost, Trimble Connect style
            const ids = await model.getEntityIdsByPickPriority(2);
            await model.resetPickPriority();
            await model.setCustomMaterial(ids, { opacity: 1 });
            await model.setVisibility(ids, false);

            // Show
            await model.setVisibility(entities, true);
        }, modelId, entities);

        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim.png", page);

        // Repeat with GPU mem geometry cache turned off (will require rebuilding geometry)
        await page.evaluate(async (modelId: string, entities: number[]) => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            (viewer.plugins.trimbim as TrimbimPlugin).settings.gpuMemoryUsage = 0;
            const model = viewer.getModel<TrimbimModel>(modelId);
            await model.updateCamera();

            // Hide
            await model.setVisibility(entities, false);

            // Make ghost, Trimble Connect style
            const ids = await model.getVisibleEntityIds(false);
            await model.setPickPriority(ids, 2 /* TrimbimPickPriority.NO_PICK */);
            await model.setCustomMaterial(ids, { opacity: 0.2 });
            await model.setVisibility(ids, true);
        }, modelId, entities);

        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-ghost.png", page);
    });

    it("Trimbim area selection", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim.html');
        await waitForModelToBuild(page);
        await areaSelection(page, 0, 0, 800, 600);
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-selection.png", page);
        await areaSelection(page, 0, 0, 400, 600);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-selection-contain.png", page);
        await areaSelection(page, 400, 0, 0, 600);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-selection-intersect.png", page);
        await areaSelection(page, 0, 0, 800, 600);
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const plugin = viewer.plugins.icons as any;
            await plugin.add({ position: new Vector3(1000000050, 1000000000, 1000000040), iconPath: "../../../demo/images/todo.png", size: 100, id: 0 });
        });
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-selection-icon.png", page);
    });

    it("Trimbim clip plane", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim-clipplane.html');
        await waitForModelToBuild(page);
        const data = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;

            // @ts-ignore
            const picker = viewer._api.picker;
            const pickPosition = new Vector2(400, 300);
            const intersectionBefore = await picker.pick(pickPosition, viewer.getModels());

            const tool = viewer.tools.clipPlane as ClipPlaneTool;
            tool.add(new Vector3(50, 0, 0), new Vector3(-1, 0, 0), new Color("#000000"));

            const intersectionAfter = await picker.pick(pickPosition, viewer.getModels());

            const clipPlane = tool.getClipPlanes()[0];
            return {position: clipPlane.position, normal: clipPlane.normal, pickIdBefore: intersectionBefore.id, pickIdAfter: intersectionAfter.id};
        });
        expect(data).eql({position: {x: 50, y: 0, z: 0}, normal: {x: -1, y: 0, z: 0}, pickIdBefore: 11489, pickIdAfter: 14559});
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-clipplane.png", page);

        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const tool = viewer.tools.clipPlane as ClipPlaneTool;
            tool.getClipPlanes()[0].enableRotation();
        });
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-clipplane-rotation.png", page);

        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModels()[0] as TrimbimModel;
            model.clipping = false;
            const tool = viewer.tools.clipPlane as ClipPlaneTool;
            tool.getClipPlanes()[0].disableRotation();
        });
        await waitForModelToBuild(page);
        const pickId = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            // @ts-ignore
            const picker = viewer._api.picker;
            const pickPosition = new Vector2(400, 300);
            const intersection = await picker.pick(pickPosition, viewer.getModels());
            return intersection.id;
        });
        expect(pickId).equal(11489);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-clipplane-disabled.png", page);
    });

    it("Trimbim get layers", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        const layers = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const modelId = "../../../demo/Full_structural.trb";
            await viewer.load(modelId);
            return await viewer.getModel<TrimbimModel>(modelId).getLayers();
        });
        // tslint:disable-next-line: no-unused-expression
        expect(layers).to.deep.equal(
            ["TS_1 REFERENCE MODELS",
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
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const modelId = "../../../demo/Full_structural.trb";
            await viewer.load(modelId);
            await viewer.getModel<TrimbimModel>(modelId).setLayerVisibility("TS_1 REFERENCE MODELS", false);
            await viewer.getModel<TrimbimModel>(modelId).setVisibility([14720], true);
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-layers.png", page);
    });

    it("Trimbim show layer, hide entity", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const modelId = "../../../demo/Full_structural.trb";
            await viewer.load(modelId);
            const model = viewer.getModel<TrimbimModel>(modelId);
            await model.setLayerVisibility("TS_1 REFERENCE MODELS", true);
            await model.setVisibility([14720], false);
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-show-layer-hide-entity.png", page);
    });

    it("Trimbim hide layer, hide entity", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const modelId = "../../../demo/Full_structural.trb";
            await viewer.load(modelId);
            await viewer.getModel<TrimbimModel>(modelId).setLayerVisibility("TS_1 REFERENCE MODELS", false);
            await viewer.getModel<TrimbimModel>(modelId).setVisibility([14720], false);
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-layers.png", page);
    });

    it("Trimbim show layer, show entity", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const modelId = "../../../demo/Full_structural.trb";
            await viewer.load(modelId);
            await viewer.getModel<TrimbimModel>(modelId).setLayerVisibility("TS_1 REFERENCE MODELS", true);
            await viewer.getModel<TrimbimModel>(modelId).setVisibility([14720], true);
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim.png", page);
    });

    it("Grid", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("webgl-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            await viewer.load("test_models/grid.trb");
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/test_models/grid-all.png", page, 0.28);

        const showGrids = async (gridEntityIds: number[]): Promise<void> => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModel<TrimbimModel>("test_models/grid.trb");
            const entityIds = await model.findEntitiesByClass("IFCGRID");
            await model.setVisibility(entityIds, false);
            await model.setVisibility(gridEntityIds, true);
        };

        await page.evaluate(showGrids, []);
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/test_models/grid-off.png", page);

        await page.evaluate(showGrids, [25]);
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/test_models/grid.png", page, 0.14);
    });

    it("Grid with broken material", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("webgl-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            await viewer.load("test_models/grid-material.trb");
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/test_models/grid-material.png", page, 1.0);
    });

    it("Grid with zero point offset", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("webgl-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            await viewer.load("test_models/grid-position.trb");
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/test_models/grid-position.png", page, 0.3);
    });

    it("Transparent texture", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("webgl-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            await viewer.load("test_models/transparent-texture.trb");
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/test_models/transparent-texture.png", page, 0.16);
    });

    it("Models", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("webgl-viewer");
            return viewers.length !== 0;
        });

        const testFiles = ["0.25x0.25meter-symbol", "draped-wms", "symbol_objects", "SweptDiskSolidContainer", "point_object", "symbol_objects_mixed_screen_world_units", "dwg", "rebars",
            "RoadMarkingArrowMultiSurface", "lightpole-and-0.25x0.25-symbol", "point_objects", "textured_surface_object", "ex-terrain-surface-ifcalignment1x1", "alignment", "alignment-nospans",
            "grid_repeating3x2", "transparent_cube", "SweptDiskSolid_spiral_500"
        ];

        for (const file of testFiles) {
            // tslint:disable-next-line:no-console
            console.log(file);
            await page.evaluate(async f => {
                const viewer = document.querySelector("webgl-viewer") as WebglViewer;
                viewer.settings.animationTime = 0;
                const plugin = viewer.plugins.trimbim as TrimbimPlugin;
                if (plugin.getModels().length > 0) await viewer.unload(plugin.getModels()[0].name);
                await viewer.load(`test_models/${f}.trb`);
            }, file);
            await waitForModelToBuild(page);
            await compareScreenshots(`packages/webgl-viewer-plugin-trimbim/test/test_models/${file}.png`, page, file.includes("grid") ? 0.04 : 0);
        }
    });

    it("Trimbim generation", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim-generator.html');
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-generator.png", page, 0.76);
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            viewer.settings.globalOpacity = 0.2;
        });
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-generator-transparent.png", page, 0.76);
        await areaSelection(page, 0, 0, 800, 600);
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-generator-transparent-selected.png", page, 0.76);
    });

    it("Trimbim editing", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim-editing.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const detail = {
                modelId: viewer.getModels()[0].modelId,
                id: 11
            } as PickEventDetail;
            // @ts-ignore
            viewer._api.eventDispatcher.picked(detail);
        });
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-editing.png", page);
    });

    it("Trimbim identifier calculation", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim-identifier.html');
        await waitForModelToBuild(page);
        const data = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModels()[0] as TrimbimModel;
            // @ts-ignore
            const builder = window.builder as ConnectIdentifierBuilder;
            const entityIds = [98];
            const entities = await model.getEntities(entityIds);
            const boundingBoxes = await model.getUntransformedBoundingBoxes(entityIds);
            const nonPersistentId = builder.tryGetNonPersistentIdentifier(entities[0], boundingBoxes[0]);

            // @ts-ignore
            const resolver = window.resolver as ConnectIdentifierResolver;
            const resolvedEntityId = resolver.tryGetEntityFromNonPersistentIdentifier("GWdvfcKrFUHOk5mZLSpWQZSZmZmZmQFAGU/BNcerFUFmLTObLSpWQZSZmQHE7ANA");

            return {nonPersistentId, resolvedEntityId};
        });

        expect(data).eql({
            nonPersistentId: "GWdvfcKrFUHOk5mZLSpWQZSZmZmZmQFAGU/BNcerFUFmLTObLSpWQZSZmQHE7ANA",
            resolvedEntityId: [98]
        });
    });

    it("Trimbim text", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim-text.html');
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-text.png", page, 1.97);
    });

    it("Trimbim text atlas", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-trimbim/demo/trimbim-text-stress.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const pointNumberSeletorElem = document.getElementById('pointNumber') as HTMLSelectElement;
            pointNumberSeletorElem.value = "50000";
            pointNumberSeletorElem.onchange(undefined);
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-text-stress.png", page, 1.11);
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            const model = viewer.getModels()[0] as TrimbimModel;
            await model.setSelection([0, 1, 2, 100, 1000, 10000, 20000, 30000, 40000, 49000, 49997, 49998, 49999]);
        });
        await compareScreenshots("packages/webgl-viewer-plugin-trimbim/test/trimbim-text-stress-selected.png", page, 1.24);
    });

    after(async () => {
        await browser.close();
        server.close();
    });
});

async function areaSelection(page: Page, x1: number, y1: number, x2: number, y2: number): Promise<void> {
    await page.evaluate(async (x1, y1, x2, y2) => {
        const viewer = document.querySelector("webgl-viewer") as WebglViewer;
        const areaSelection = viewer.tools.areaSelection as AreaSelectionTool;
        const event = { originalEvent: new MouseEvent("mouseup") } as PointerInput;

        // @ts-ignore
        areaSelection._startPoint.set(x1, y1);
        // @ts-ignore
        areaSelection._pointTopLeft.set(Math.min(x1, x2), Math.min(y1, y2));
        // @ts-ignore
        areaSelection._pointBottomRight.set(Math.max(x1, x2), Math.max(y1, y2));
        // @ts-ignore
        await areaSelection._upCallback(event);
    }, x1, y1, x2, y2);
    await page.waitForTimeout(500);
}
