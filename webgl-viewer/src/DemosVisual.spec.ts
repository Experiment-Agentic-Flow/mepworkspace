import puppeteer from "puppeteer";
import {Browser, Frame, Page} from "puppeteer";
import {createServer} from "http-server";
import {Server} from "http";
import resemble from "resemblejs";
import {ResembleAnalysis, ResembleComparisonResult} from "resemblejs";
import * as fs from "fs";
import {WebglViewer} from "./WebglViewer";
import {ProjectionType, QualityPreset, ViewPreset} from "./common";
import {Vector3} from "three";
import {expect} from "chai";

// To generate screenshot references set this to true and run tests
const generateReferences = false;

describe("DemosVisual", () => {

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

    it("simple.html", async () => {
        await page.goto('http://localhost:4001/demo/simple.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/simple.png", page);

        const error = await page.evaluate(async () => {
            try {
                // @ts-ignore
                await window.viewer.load("bad-model-type");
            }
            catch (e: any) {
                return e.message;
            }
        });
        expect(error).equal("Unknown model type: bad-model-type");
    });

    it("multiple-viewers.html", async () => {
        await page.goto('http://localhost:4001/demo/multiple-viewers.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/multiple-viewers.png", page);
    });

    it("multiple-models.html", async () => {
        await page.goto('http://localhost:4001/demo/multiple-models.html');
        await waitForModelToBuild(page, 2);
        await compareScreenshots("test/multiple-models.png", page);
    });

    it("darkmode.html", async () => {
        await page.goto('http://localhost:4001/demo/darkmode.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/darkmode.png", page);
    });

    it("gltf.html", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-gltf/gltf.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/gltf.png", page);
    });

    it("background.html", async () => {
        await page.goto('http://localhost:4001/demo/background.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/background.png", page);
        await page.evaluate(async () => {
            const viewer = document.getElementById("viewer1") as WebglViewer;
            viewer.scrollIntoView();
            viewer.settings.backgroundRotation = 45;
        });
        await compareScreenshots("test/background-skybox.png", page);
    });

    it("transparency.html", async () => {
        await page.goto('http://localhost:4001/demo/transparency.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/transparency.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            viewer.settings.orderIndependentTransparency = false;
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/transparency-nodepthpeeling.png", page);
        await page.evaluate(() => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            viewer.settings.orderIndependentTransparency = true;
            viewer.camera.position = new Vector3(74.7, 6.7, 41.4);
            viewer.camera.rotation = {pitch: 1.510233, yaw: 1.6112319};
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/transparency-nearclipping.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            await (viewer.plugins.icons as any).add({position: new Vector3(50, 0, 40), iconPath: "../demo/images/todo.png", size: 100, id: 0});
            await viewer.camera.fitToView({viewPreset: ViewPreset.Axon});
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/transparency-icons.png", page);
    });

    it("tools.html", async () => {
        await page.goto('http://localhost:4001/demo/tools.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/tools.png", page);
    });

    it("icons.html", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-icons/icons.html');
        await waitForModelToBuild(page, 2);
        await compareScreenshots("test/icons.png", page);
    });

    it("contextmenu.html", async () => {
        await page.goto('http://localhost:4001/demo/contextmenu.html');
        await waitForModelToBuild(page, 2);
        await compareScreenshots("test/contextmenu.png", page);
    });

    it("screenshot.html", async () => {
        await page.goto('http://localhost:4001/demo/screenshot.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            // @ts-ignore
            await window.makeScreenshot();
        });
        await compareScreenshots("test/screenshot.png", page);
    });

    it("Orthographic projection", async () => {
        await page.goto('http://localhost:4001/demo/simple.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            viewer.camera.projectionType = ProjectionType.Ortho;
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/ortho.png", page);

        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            viewer.camera.projectionType = ProjectionType.Perspective;
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/simple.png", page);
    });

    it("Orthographic zooming", async () => {
        await page.goto('http://localhost:4001/demo/tools.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            viewer.camera.projectionType = ProjectionType.Ortho;
            // @ts-ignore
            await viewer.tools.zoom._scrollStart({x: 400, y: 300});
            // @ts-ignore
            await viewer.tools.zoom.orthographicZoom(viewer._api.camera, -0.9);
        });
        await waitForModelToBuild(page);

        // small objects (lower lod) should appear and near clipping is adjusted to a chosen zoom point
        await compareScreenshots("test/ortho-zoom.png", page);
    });

    it("envmap.html", async () => {
        await page.goto('http://localhost:4001/demo/envmap.html');
        await waitForModelToBuild(page, 2);
        await compareScreenshots("test/envmap.png", page);
    });

    it("compass.html", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-compass/compass.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/compass.png", page);
    });

    it("locus.html", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-locus/demo/locus.html');
        await waitForModelToBuild(page, 3);
        await compareScreenshots("test/locus.png", page);
    });

    it("sandbox.html", async () => {
        await page.goto('http://localhost:4001/demo/sandbox.html');
        const frames = await page.frames();
        await waitForModelToBuild(frames[1], 2);
        await compareScreenshots("test/sandbox.png", page);
    });

    it("stress-test.html", async () => {
        await page.goto('http://localhost:4001/demo/stress-test.html');
        await page.waitForFunction(() => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            // @ts-ignore Disable rendering because software renderer takes too long
            viewer._api.renderingManager.enabled = false;
            const plugin = viewer.plugins.trimbim as any;
            return plugin.getModels().length === 200;
        }, {timeout: 100000});
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            // @ts-ignore
            viewer._api.renderingManager.enabled = true;
            // @ts-ignore
            viewer._api.renderingManager.redraw();
        });
        await compareScreenshots("test/stress-test.png", page);
    }).timeout(600000);

    it("es5.html", async () => {
        await page.goto('http://localhost:4001/demo/es5.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/tools.png", page);
    }).timeout(15000);

    it("webgl1.html", async () => {
        await page.goto('http://localhost:4001/demo/webgl1.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/webgl1.png", page);
    });

    it("Model can be unloaded", async () => {
        await page.goto('http://localhost:4001/demo/tools.html');
        await waitForModelToBuild(page);
        const data = await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            viewer.selection.set("./Full_structural.trb", [14724]);
            await viewer.unload("./Full_structural.trb");
            return {
                selection: viewer.selection.get("./Full_structural.trb"),
                models: viewer.getModels(),
                // @ts-ignore
                bb: viewer._api.models.worldBoundingBox.value
            };
        });
        expect(data).eql({
            models: [],
            // empty bounding box
            bb: {max: {x: null, y: null, z: null}, min: {x: null, y: null, z: null}}
        });
    });

    it("quality.html", async () => {
        await page.goto('http://localhost:4001/demo/quality.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/tools.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            viewer.applyQualityPreset(QualityPreset.HighQuality);
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/quality-high.png", page);
        await page.evaluate(() => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            viewer.applyQualityPreset(QualityPreset.HighPerformance)
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/quality-performance.png", page);
        await page.evaluate(() => {
            const viewer = document.querySelector("webgl-viewer") as WebglViewer;
            viewer.applyQualityPreset(QualityPreset.MaxPerformance)
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/quality-max-performance.png", page);
    });

    it("materia.html", async () => {
        await page.goto('http://localhost:4001/packages/webgl-viewer-plugin-materia/demo/materia.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/materia.png", page);
    });

    it("debug-render.html", async () => {
        await page.goto('http://localhost:4001/demo/debug-render.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/debug-render.png", page);
    });

    after(async () => {
        await browser.close();
        server.close();
    });
});

export async function compareScreenshots(referencePath: string, page: Page, matchTolerance: number = 0): Promise<void> {
    await page.evaluate(() => {
        // remove all control elements from the page as font rendering is not consistent across platforms
        for (const controls of Array.from(document.getElementsByClassName("controls")))
            controls.parentElement.removeChild(controls);

        const viewers = document.getElementsByTagName("webgl-viewer");
        for (const viewer of viewers)
            // @ts-ignore - force render before making a screenshot
            viewer._api.renderingManager.composer.render();
    });

    if (generateReferences)
        await page.screenshot({ path: referencePath });

    const path = referencePath + ".actual.png";
    await page.screenshot({ path: path });
    const result = await compareImages(path, referencePath);

    if (result.misMatchPercentage === undefined) throw new Error(`Error matching screenshots ${referencePath} ${JSON.stringify(result)}`);
    else if (Number(result.misMatchPercentage) > matchTolerance) throw new Error(`Screenshot mismatch ${referencePath} ${result.misMatchPercentage}%`);
    else fs.unlink(path, () => Promise.resolve());
}

async function compareImages(path: string, referencePath: string): Promise<ResembleComparisonResult> {
    return new Promise((resolve: (r: ResembleComparisonResult) => void) => {
        const imageAnalysis = resemble(path) as ResembleAnalysis;
        imageAnalysis.compareTo(referencePath)
            .ignoreAntialiasing()
            .onComplete(result => resolve(result));
    });
}

export function launchServer(): Server {
    const server = createServer({ root: "./", cors: true }) as Server;
    server.listen(4001);
    return server;
}

export async function launchBrowser(): Promise<Browser> {
    return await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--font-render-hinting=none'] }) as Browser;
}

export async function waitForModelToBuild(page: Page | Frame, modelsCount: number = 1): Promise<void> {
    await page.waitForFunction((modelsCount: number) => {
        const viewers = document.getElementsByTagName("webgl-viewer");
        if (viewers.length === 0) return false;

        for (const viewer of Array.from(viewers) as WebglViewer[]) {
            viewer.settings.animationTime = 0;
            if (viewer.getModels().length < modelsCount) return false;
            for (const model of viewer.getModels())
                if (model.isLoading()) return false;
        }
        return true;
    }, {timeout: 150000}, modelsCount);
    await page.waitForTimeout(200); // wait for buffers to be uploaded to GPU memory and rendered to screen
}

export async function createPage(browser: Browser, onError: (error?: Error) => void): Promise<Page> {
    const page = await browser.newPage();

    page.on("error", error => {
        console.error(error);
        onError(error);
    });
    page.on("pageerror", error => {
        console.error(error);
        onError(error);
    });
    page.on("console", log => {
        let text = log.text();
        // add location for 404 errors
        if (!log.location().lineNumber) text += ` ${log.location().url}`;
        if (log.type() === "error") {
            console.error(`puppeteer: ${text} ${page.url()}`);
            onError(new Error(text));
        }
        else {
            // tslint:disable-next-line:no-console
            console.log(`puppeteer: ${text}`);
        }
    });

    return page;
}
