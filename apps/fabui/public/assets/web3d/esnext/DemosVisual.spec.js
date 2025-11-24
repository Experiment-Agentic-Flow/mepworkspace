import { Color, Quaternion, Vector2, Vector3 } from "three";
import { expect } from "chai";
import { compareScreenshots, createPage, initApiForTesting, launchBrowser, launchServer, waitForModelsToFullyRender, } from "./Helpers/test-utils.js";
describe("DemosVisual", () => {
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
    it("simple.html", async () => {
        await page.goto("http://localhost:4001/demo/simple.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/simple.png", page);
        const error = await page.evaluate(async () => {
            try {
                // @ts-ignore
                await window.viewer.load("bad-model-type");
            }
            catch (e) {
                return e.message;
            }
        });
        expect(error).equal("Unknown model type: bad-model-type");
    });
    it("multiple-viewers.html", async () => {
        await page.goto("http://localhost:4001/demo/multiple-viewers.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/multiple-viewers.png", page);
    });
    it("multiple-versions.html", async () => {
        await page.goto("http://localhost:4001/demo/multiple-versions.html");
        const result = await page.evaluate(() => {
            return [
                document.getElementsByTagName("web3d-viewer").length,
                document.getElementsByTagName("web3d-viewer1").length,
                document.getElementsByTagName("web3d-viewer2").length
            ];
        });
        expect(result).eql([1, 2, 1]);
    });
    it("multiple-models.html", async () => {
        await page.goto("http://localhost:4001/demo/multiple-models.html");
        await waitForModelsToFullyRender(page, 2);
        await compareScreenshots("test/multiple-models.png", page);
    });
    it("darkmode.html", async () => {
        await page.goto("http://localhost:4001/demo/darkmode.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/darkmode.png", page);
    });
    it("gltf.html", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-gltf/gltf.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/gltf.png", page);
    });
    it("background.html", async () => {
        await page.goto("http://localhost:4001/demo/background.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/background.png", page);
        await page.evaluate(async () => {
            const viewer = document.getElementById("viewer1");
            viewer.scrollIntoView();
            viewer.settings.backgroundRotation = 45;
        });
        await compareScreenshots("test/background-skybox.png", page);
    });
    it("Clear color background", async () => {
        await page.goto("http://localhost:4001/demo/simple.html");
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            // @ts-ignore
            window.viewer.settings.background = new Color(1, 1, 1);
        });
        await compareScreenshots("test/background-color.png", page);
        await page.evaluate(async () => {
            // @ts-ignore
            window.viewer.settings.renderEdges = false;
        });
        await compareScreenshots("test/background-color-noedge.png", page);
        await page.evaluate(async () => {
            // @ts-ignore
            window.viewer.settings.orderIndependentTransparency = false;
        });
        await compareScreenshots("test/background-color-noedge.png", page);
    });
    it("transparency.html", async () => {
        await page.goto("http://localhost:4001/demo/transparency.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/transparency.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.settings.orderIndependentTransparency = false;
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/transparency-nodepthpeeling.png", page);
        await page.evaluate(() => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.settings.orderIndependentTransparency = true;
            viewer.camera.position = new Vector3(74.7, 6.7, 41.4);
            viewer.camera.rotation = { pitch: 1.510233, yaw: 1.6112319 };
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/transparency-nearclipping.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            await viewer.plugins.icons.add({ position: new Vector3(50, 0, 40), iconPath: "../demo/images/todo.png", size: 100, id: 0 });
            await viewer.camera.fitToView({ viewPreset: "axon" /* ViewPreset.Axon */ });
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/transparency-icons.png", page);
    });
    it("tools.html", async () => {
        await page.goto("http://localhost:4001/demo/tools.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/tools.png", page);
    });
    it("icons.html", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-icons/icons.html");
        await waitForModelsToFullyRender(page, 2);
        await compareScreenshots("test/icons.png", page, 0.01);
    });
    it("contextmenu.html", async () => {
        await page.goto("http://localhost:4001/demo/contextmenu.html");
        await waitForModelsToFullyRender(page, 2);
        await compareScreenshots("test/contextmenu.png", page);
    });
    it("screenshot.html", async () => {
        await page.goto("http://localhost:4001/demo/screenshot.html");
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            // @ts-ignore
            await window.makeScreenshot();
            // @ts-ignore
            await window.makeScreenshot(new Vector2(200, 200), "image/jpeg", 1.0);
            // @ts-ignore
            await window.displayColorBuffer();
            // @ts-ignore
            await window.displayNormalBuffer();
            // @ts-ignore
            await window.displayDepthBuffer();
        });
        await compareScreenshots("test/screenshot.png", page, 0.35);
    });
    it("Orthographic projection", async () => {
        await page.goto("http://localhost:4001/demo/simple.html");
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.camera.projectionType = "ortho" /* ProjectionType.Ortho */;
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/ortho.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.camera.projectionType = "perspective" /* ProjectionType.Perspective */;
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/ortho-off.png", page);
    });
    it("Orthographic zooming", async () => {
        await page.goto("http://localhost:4001/demo/tools.html");
        await initApiForTesting(page);
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.camera.projectionType = "ortho" /* ProjectionType.Ortho */;
            // @ts-ignore
            await window.api.toolManager.tools.zoom._scrollStart({ x: 400, y: 300 });
            // @ts-ignore
            await window.api.toolManager.tools.zoom.orthographicZoom(window.api.camera, -0.9);
        });
        await waitForModelsToFullyRender(page);
        // small objects (lower lod) should appear and near clipping is adjusted to a chosen zoom point
        await compareScreenshots("test/ortho-zoom.png", page);
    });
    it("envmap.html", async () => {
        await page.goto("http://localhost:4001/demo/envmap.html");
        await waitForModelsToFullyRender(page, 2);
        await compareScreenshots("test/envmap.png", page);
    });
    it("compass.html", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-compass/compass.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/compass.png", page);
        await page.evaluate(() => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.plugins.compass.offset = new Vector2(25, 50);
        });
        await compareScreenshots("test/compass-offset.png", page);
        await page.evaluate(() => {
            // @ts-ignore
            customCompass();
        });
        await compareScreenshots("test/compass-custom.png", page);
    });
    it("sandbox.html", async () => {
        await page.goto("http://localhost:4001/demo/sandbox.html");
        const frames = page.frames();
        await waitForModelsToFullyRender(frames[1], 2);
        await compareScreenshots("test/sandbox.png", page);
    });
    it("stress-test.html", async () => {
        await page.goto("http://localhost:4001/demo/stress-test.html");
        await initApiForTesting(page);
        await page.waitForFunction(async () => {
            const viewer = document.querySelector("web3d-viewer");
            // @ts-ignore Disable rendering because software renderer takes too long
            window.api.renderingManager.enabled = false;
            const plugin = viewer.plugins.trimbim;
            if (plugin.getModels().length !== 200)
                return false;
            for (const model of viewer.getModels())
                if (model.isLoading())
                    return false;
            return true;
        }, { timeout: 200000 });
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            // @ts-ignore
            window.api.renderingManager.enabled = true;
            await viewer.waitForRender();
        });
        await compareScreenshots("test/stress-test.png", page);
    }).timeout(600000);
    it("Model can be unloaded", async () => {
        await page.goto("http://localhost:4001/demo/tools.html");
        await initApiForTesting(page);
        await waitForModelsToFullyRender(page);
        const data = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.selection.set("./Full_structural.trb", [14724]);
            await viewer.unload("./Full_structural.trb");
            return {
                selection: viewer.selection.get("./Full_structural.trb"),
                models: viewer.getModels(),
                // @ts-ignore
                bb: window.api.models.worldBoundingBox.value
            };
        });
        expect(data).eql({
            models: [],
            // empty bounding box
            bb: { max: { x: null, y: null, z: null }, min: { x: null, y: null, z: null }, isBox3: true }
        });
    });
    it("quality.html", async () => {
        await page.goto("http://localhost:4001/demo/quality.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/tools.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.applyQualityPreset(1 /* QualityPreset.HighQuality */);
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/quality-high.png", page);
        await page.evaluate(() => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.applyQualityPreset(-1 /* QualityPreset.HighPerformance */);
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/quality-performance.png", page);
        await page.evaluate(() => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.applyQualityPreset(-2 /* QualityPreset.MaxPerformance */);
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/quality-max-performance.png", page);
    });
    it("debug-render.html", async () => {
        await page.goto("http://localhost:4001/demo/debug-render.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/debug-render.png", page);
    });
    it("Billboards are correctly rendered", async () => {
        await page.goto("http://localhost:4001/demo/billboard-test.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/billboards.png", page);
        await page.evaluate(() => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.camera.projectionType = "ortho" /* ProjectionType.Ortho */;
        });
        await compareScreenshots("test/billboards-ortho.png", page);
    });
    it("Modus", async () => {
        await page.goto("http://localhost:4001/demo/modus/index.html");
        await waitForModelsToFullyRender(page);
        await page.evaluate(() => {
            // @ts-ignore
            window.animating = false;
        });
        await compareScreenshots("test/modus.png", page, 3.64);
    });
    it("Modus UX page", async () => {
        await page.goto("http://localhost:4001/demo/modus/ux.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/modus-ux.png", page, 4.64);
    });
    it("cubos.html", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-cubos/demo/cubos.html");
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            // @ts-ignore
            window.viewer.settings.animationTime = 0;
            // @ts-ignore
            await model.addLine();
            // @ts-ignore
            await window.addTestTrimBim();
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/cubos.png", page);
    });
    it("panorama.html", async () => {
        await page.goto("http://localhost:4001/demo/panorama.html");
        await page.waitForFunction(() => {
            return !!document.querySelector("web3d-viewer");
        });
        await compareScreenshots("test/panorama.png", page);
    });
    it("grid.html", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-grid/demo/grid.html");
        await waitForModelsToFullyRender(page, 4);
        await page.evaluate(() => {
            // @ts-ignore
            const grid = window.grid;
            grid.axesVisible = true;
        });
        await compareScreenshots("test/grid.png", page);
    });
    // TODO: rendering result is unstable, need to find a way to know when all splats are rendered
    // it("gaussiansplatting.html", async () => {
    //     await page.goto("http://localhost:4001/packages/web3d-plugin-gaussiansplatting/demo/gaussiansplatting.html");
    //     await waitForModelsToFullyRender(page, 2, 1500000);
    //     await compareScreenshots("test/gaussiansplatting.png", page);
    // });
    it("redraw(false) should not cancel previous redraw(true) requests", async () => {
        await page.goto("http://localhost:4001/demo/simple.html");
        await initApiForTesting(page);
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            // if a lastMainRenderingTime exists render will be called at least once so make it undefined:
            // @ts-ignore
            window.api.renderingManager.lastMainRenderTime = undefined;
            // move model then call redraw(true) to draw the new position.
            const model = viewer.getModels()[0];
            model.root.position.set(0, 0, 10);
            // @ts-ignore
            window.api.renderingManager.redraw(true);
            // check that redraw(false) does not prevent the new position being drawn by cancelling
            // the previous redraw(true) request.
            // @ts-ignore
            window.api.renderingManager.redraw(false);
            // @ts-ignore
            await window.api.renderingManager.waitForRender();
        });
        await compareScreenshots("test/redraw-true-then-false.png", page);
    });
    it("clip box", async () => {
        await page.goto('http://localhost:4001/demo/clipping.html');
        await initApiForTesting(page);
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.add(new Vector3(50, 10, 40), new Quaternion(), new Vector3(20, 20, 20));
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.add(new Vector3(85, -3, 40), new Quaternion(0, 0, 0.9238795325112867, 0.3826834323650898), new Vector3(20, 20, 40));
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-changed.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.selectClipBox();
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-selected.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.clear();
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-cleared.png", page);
    });
    it("clip box state changes", async () => {
        await page.goto('http://localhost:4001/demo/clipping.html');
        await initApiForTesting(page);
        await waitForModelsToFullyRender(page);
        // add a clip box
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.add(new Vector3(50, 10, 40), new Quaternion(), new Vector3(20, 20, 20));
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-deselected.png", page);
        // select the clip box
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.selectClipBox();
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-selectedforedit.png", page);
        // set mode to "move"
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.mode = "move" /* ClipBoxMode.MOVE */;
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-selectedformove.png", page);
        // set mode to "resize" (EDIT)
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.mode = "edit" /* ClipBoxMode.EDIT */;
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-selectedforedit.png", page);
        // deselect the clip box
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.deselectClipBox();
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-deselected.png", page);
        // set controls invisible
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.controlsVisible = false;
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-invisible.png", page);
        // set controls visible
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.controlsVisible = true;
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-deselected.png", page);
        // reselect the clip box
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.selectClipBox();
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-selectedforedit.png", page);
        // set controls invisible
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.controlsVisible = false;
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-invisible.png", page);
        // set controls visible
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.controlsVisible = true;
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-selectedforedit.png", page);
        // deselect the clip box
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.deselectClipBox();
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-deselected.png", page);
        // clipping off
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            model.clipping = false;
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-deselected-noclipping.png", page);
        // clipping on
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            model.clipping = true;
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-deselected.png", page);
        // remove the clip box
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.clear();
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-invisible-noclipping.png", page);
        // add a new clip box and select it. Check showing expected mode.
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.add(new Vector3(50, 10, 40), new Quaternion(), new Vector3(20, 20, 20));
            tool.selectClipBox();
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-selectedforedit.png", page);
        // remove the clip box
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.clear();
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-invisible-noclipping.png", page);
        // change mode to "move"
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.mode = "move" /* ClipBoxMode.MOVE */;
        });
        await waitForModelsToFullyRender(page);
        // add clip box but don't select it. Check that box does not appear selected.
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.add(new Vector3(50, 10, 40), new Quaternion(), new Vector3(20, 20, 20));
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-deselected.png", page);
        // select clip box and check "MOVE" mode is shown
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipBox;
            tool.selectClipBox();
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/clipbox-visible-selectedformove.png", page);
    });
    it("clip plane", async () => {
        await page.goto('http://localhost:4001/demo/clipping.html');
        await initApiForTesting(page);
        await waitForModelsToFullyRender(page);
        const data = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            // @ts-ignore
            const picker = window.api.picker;
            const pickPosition = new Vector2(400, 300);
            const intersectionBefore = await picker.pick(pickPosition, viewer.getModels());
            const tool = viewer.tools.clipPlane;
            tool.add(new Vector3(50, 0, 0), new Vector3(-1, 0, 0), new Color("#000000"));
            const intersectionAfter = await picker.pick(pickPosition, viewer.getModels());
            const clipPlane = tool.getClipPlanes()[0];
            return { position: clipPlane.position, normal: clipPlane.normal, pickIdBefore: intersectionBefore.id, pickIdAfter: intersectionAfter.id };
        });
        expect(data).eql({ position: { x: 50, y: 0, z: 0 }, normal: { x: -1, y: 0, z: 0 }, pickIdBefore: 11489, pickIdAfter: 14559 });
        await compareScreenshots("test/clipplane.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipPlane;
            tool.getClipPlanes()[0].enableRotation();
        });
        await compareScreenshots("test/clipplane-rotation.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            model.clipping = false;
            const tool = viewer.tools.clipPlane;
            tool.getClipPlanes()[0].disableRotation();
        });
        await waitForModelsToFullyRender(page);
        const pickId = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            // @ts-ignore
            const picker = window.api.picker;
            const pickPosition = new Vector2(400, 300);
            const intersection = await picker.pick(pickPosition, viewer.getModels());
            return intersection.id;
        });
        expect(pickId).equal(11489);
        await compareScreenshots("test/clipplane-disabled.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const tool = viewer.tools.clipPlane;
            tool.removeById(tool.getClipPlanes()[0].id);
        });
        await compareScreenshots("test/clipplane-removed.png", page);
    });
    it("clip plane line LODs", async () => {
        await page.goto('http://localhost:4001/demo/clipping.html');
        await initApiForTesting(page);
        await waitForModelsToFullyRender(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            viewer.applyQualityPreset(-1);
            const tool = viewer.tools.clipPlane;
            tool.add(new Vector3(50, 0, 24), new Vector3(0, 0, -1), new Color("#000000"));
        });
        await compareScreenshots("test/clipplane-lods.png", page);
    });
    after(async () => {
        await browser.close();
        server.close();
    });
});
//# sourceMappingURL=DemosVisual.spec.js.map