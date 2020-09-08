import * as puppeteerModule from "puppeteer";
import { createServer } from "http-server";
import { compareScreenshots, createPage, waitForModelToBuild } from "@technology/webgl-viewer/dist/esnext/DemosVisual.spec";
// @ts-ignore puppeteer is built for commonjs modules
const puppeteer = puppeteerModule.default;
describe("TrimbimVisual", () => {
    let server;
    let browser;
    let page;
    before(async () => {
        server = createServer({ root: "./" });
        server.listen(4001);
        browser = await puppeteer.launch({ args: ['--no-sandbox'] });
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
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/demo/trimbim.html');
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim.png", page);
    }).timeout(15000);
    it("Trimbim object states", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/demo/trimbim.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            const plugin = viewer.plugins.trimbim;
            viewer.selection.set("../../../demo/Full_structural.trb", [14445]);
            await plugin.getModel("../../../demo/Full_structural.trb").setMaterial({ color: "#ff0000" }, [14724]);
            await plugin.getModel("../../../demo/Full_structural.trb").setVisibility(false, [14008]);
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim-states.png", page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            const plugin = viewer.plugins.trimbim;
            viewer.selection.clear();
            await plugin.resetMaterial();
            await plugin.resetVisibility();
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim.png", page);
    }).timeout(15000);
    it("Trimbim area selection", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/demo/trimbim.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            const areaSelection = viewer.tools.areaSelection;
            const event = { originalEvent: new MouseEvent("mouseup") };
            // @ts-ignore
            areaSelection._pointTopLeft.set(0, 0);
            // @ts-ignore
            areaSelection._pointBottomRight.set(800, 600);
            // @ts-ignore
            await areaSelection._upCallback(event);
        });
        await page.waitFor(500);
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim-selection.png", page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            await viewer.icons.add({ position: { x: 1000000050, y: 1000000000, z: 1000000040 }, iconPath: "../../../demo/images/todo.png", size: 100, id: 0 });
        });
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim-selection-icon.png", page);
    }).timeout(15000);
    it("Trimbim clip plane", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/demo/trimbim-clipplane.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            const tool = viewer.tools.clipPlanes;
            tool.add({ coplanarPoint: { x: 50, y: 0, z: 0 }, normal: { x: -1, y: 0, z: 0 } });
        });
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim-clipplane.png", page);
    }).timeout(15000);
    it("Trimbim hide layers", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            const plugin = viewer.plugins.trimbim;
            plugin.settings = { hiddenLayers: ["TS_1 REFERENCE MODELS"] };
            await viewer.load(`../../../demo/Full_structural.trb`);
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim-layers.png", page);
    }).timeout(15000);
    it("Grid", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("webgl-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            await viewer.load("test_models/grid.trb");
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/test_models/grid-all.png", page, 0.28);
        const showGrids = async (gridEntityIds) => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            const trimbimPlugin = viewer.plugins.trimbim;
            const request = { find: { $definition: { geometryType: 9 /* TrimbimGeometryType.GridLineContainer */ } } };
            const model = trimbimPlugin.getModel("test_models/grid.trb");
            const result = await model.query(request);
            await model.setVisibility(false, result.output.find.entityIds);
            await model.setVisibility(true, gridEntityIds);
        };
        await page.evaluate(showGrids, []);
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/test_models/grid-off.png", page);
        await page.evaluate(showGrids, [25]);
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/test_models/grid.png", page, 0.14);
    }).timeout(15000);
    it("Grid with broken material", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("webgl-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            await viewer.load("test_models/grid-material.trb");
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/test_models/grid-material.png", page, 0.65);
    }).timeout(15000);
    it("Grid with zero point offset", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("webgl-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            await viewer.load("test_models/grid-position.trb");
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/test_models/grid-position.png", page, 0.16);
    }).timeout(15000);
    it("Transparent texture", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("webgl-viewer");
            return viewers.length !== 0;
        });
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            viewer.plugins.trimbim.settings.transparentMeshTextures = true;
            await viewer.load("test_models/transparent-texture.trb");
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/test_models/transparent-texture.png", page, 0.16);
    }).timeout(15000);
    it("Models", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/test/test.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("webgl-viewer");
            return viewers.length !== 0;
        });
        const testFiles = ["0.25x0.25meter-symbol", "draped-wms", "symbol_objects", "SweptDiskSolidContainer", "point_object", "symbol_objects_mixed_screen_world_units",
            "RoadMarkingArrowMultiSurface", "boreholes-model", "lightpole-and-0.25x0.25-symbol", "point_objects", "textured_surface_object", "ex-terrain-surface-ifcalignment1x1", "alignment", "alignment-nospans",
            "transparent_cube" // test image depth peeling is broken due to SwiftShader depth precision
        ];
        for (const file of testFiles) {
            // tslint:disable-next-line:no-console
            console.log(file);
            await page.evaluate(async (f) => {
                const viewer = document.getElementsByTagName("webgl-viewer")[0];
                viewer.settings.animationTime = 0;
                const plugin = viewer.plugins.trimbim;
                if (plugin.getModelIds().length > 0)
                    await viewer.unload(plugin.getModelIds()[0]);
                // TODO: fitToView is unstable
                await viewer.load(`test_models/${f}.trb`, { fitToView: false });
                await viewer.fitToView();
                await viewer.fitToView();
            }, file);
            await waitForModelToBuild(page);
            await compareScreenshots(`packages/TrimbimPlugin/test/test_models/${file}.png`, page);
        }
    }).timeout(150000);
    it("Trimbim generation", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/demo/trimbim-generator.html');
        await page.waitForFunction(() => {
            const viewers = document.getElementsByTagName("webgl-viewer");
            return viewers.length !== 0;
        });
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0];
            await viewer.setCamera({
                position: {
                    x: 1.7283337877670355,
                    y: -159.88111179837142,
                    z: 0.5125874316241124,
                },
                quaternion: {
                    x: -0.07535476798717038,
                    y: 0.7495319726224505,
                    z: 0.6543665033198256,
                    w: -0.06578723501776401,
                },
            });
        });
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim-generator.png", page, 0.18);
    }).timeout(15000);
    after(async () => {
        await browser.close();
        server.close();
    });
});
//# sourceMappingURL=TrimbimVisual.spec.js.map