import * as puppeteerModule from "puppeteer";
import {Browser, Page} from "puppeteer";
import {createServer} from "http-server";
import {Server} from "http";
import {WebglViewer} from "@technology/webgl-viewer/dist/esnext/Viewer/WebglViewer";
import {compareScreenshots, createPage, waitForModelToBuild} from "@technology/webgl-viewer/dist/esnext/DemosVisual.spec";
import {TrimbimPlugin} from "./TrimbimPlugin";
import {AreaSelectionTool} from "@technology/webgl-viewer/dist/esnext/Viewer/Tools/AreaSelectionTool";
import {PointerInput} from "@technology/webgl-viewer/dist/esnext/Viewer/InputHandler";
import {ClipPlaneTool} from "./Tools/ClipPlaneTool";
// @ts-ignore puppeteer is built for commonjs modules
const puppeteer = puppeteerModule.default;

describe("TrimbimVisual", () => {

    let server: Server;
    let browser: Browser;
    let page: Page;

    before(async () => {
        server = createServer({ root: "./" }) as Server;
        server.listen(4001);
        browser = await puppeteer.launch({args: ['--no-sandbox']}) as Browser;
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
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/demo/trimbim.html');
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim.png", page);
    }).timeout(15000);

    it("Trimbim object states", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/demo/trimbim.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            const plugin = viewer.plugins.trimbim as TrimbimPlugin;

            viewer.selection.set("../../../demo/Full_structural.trb", [14445]);
            await plugin.getModel("../../../demo/Full_structural.trb").setMaterial(
                {color: "#ff0000"}, [14724]
            );
            await plugin.getModel("../../../demo/Full_structural.trb").setVisibility(
                false, [14008]
            );
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim-states.png", page);

        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            const plugin = viewer.plugins.trimbim as TrimbimPlugin;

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
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            const areaSelection = viewer.tools.areaSelection as AreaSelectionTool;
            const event = {originalEvent: new MouseEvent("mouseup")} as PointerInput;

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
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            await viewer.icons.add({position: {x:1000000050, y:1000000000, z:1000000040}, iconPath: "../../../demo/images/todo.png", size: 100, id: 0});
        });
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim-selection-icon.png", page);
    }).timeout(15000);

    it("Trimbim clip plane", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/demo/trimbim-clipplane.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            const tool = viewer.tools.clipPlanes as ClipPlaneTool;
            tool.add({coplanarPoint: {x:50, y:0, z:0}, normal: {x:-1, y:0, z:0}});
        });
        await compareScreenshots("packages/TrimbimPlugin/test/trimbim-clipplane.png", page);
    }).timeout(15000);

    it("Trimbim hide layers", async () => {
        await page.goto('http://localhost:4001/packages/TrimbimPlugin/test/test.html');
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            const plugin = viewer.plugins.trimbim as TrimbimPlugin;
            plugin.settings = {hiddenLayers: ["TS_1 REFERENCE MODELS"]};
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
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            await viewer.load("test_models/grid.trb");
        });
        await waitForModelToBuild(page);
        await compareScreenshots("packages/TrimbimPlugin/test/test_models/grid-all.png", page, 0.28);

        const showGrids = async (gridEntityIds: number[]): Promise<void> => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            const trimbimPlugin = (viewer.plugins.trimbim as TrimbimPlugin);
            const request = { find: { $definition: {geometryType: 9 /* TrimbimGeometryType.GridLineContainer */} } };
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
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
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
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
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
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            (viewer.plugins.trimbim as TrimbimPlugin).settings.transparentMeshTextures = true;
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
            await page.evaluate(async f => {
                const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
                viewer.settings.animationTime = 0;
                const plugin = viewer.plugins.trimbim as TrimbimPlugin;
                if (plugin.getModelIds().length > 0) await viewer.unload(plugin.getModelIds()[0]);
                // TODO: fitToView is unstable
                await viewer.load(`test_models/${f}.trb`, {fitToView: false});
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
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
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
