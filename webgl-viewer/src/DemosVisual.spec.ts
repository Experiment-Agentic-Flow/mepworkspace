import * as puppeteerModule from "puppeteer";
import { Browser, Page } from "puppeteer";
import { createServer } from "http-server";
import { Server } from "http";
import * as resembleModule from "resemblejs";
import { ResembleAnalysis, ResembleComparisonResult } from "resemblejs";
import * as fs from "fs";
import { WebglViewer } from "./Viewer/WebglViewer";
import { ProjectionType, ViewPreset } from "./interfaces";
// @ts-ignore puppeteer is built for commonjs modules
const puppeteer = puppeteerModule.default;
// @ts-ignore resemblejs is built for commonjs modules
const resemble = resembleModule.default;

// To generate screenshot references set this to true and run tests
const generateReferences = false;

describe("DemosVisual", () => {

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

    it("simple.html", async () => {
        await page.goto('http://localhost:4001/demo/simple.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/simple.png", page);
    }).timeout(15000);

    it("multiple-viewers.html", async () => {
        await page.goto('http://localhost:4001/demo/multiple-viewers.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/multiple-viewers.png", page);
    }).timeout(15000);

    it("multiple-models.html", async () => {
        await page.goto('http://localhost:4001/demo/multiple-models.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/multiple-models.png", page);
    }).timeout(15000);

    it("darkmode.html", async () => {
        await page.goto('http://localhost:4001/demo/darkmode.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/darkmode.png", page);
    }).timeout(15000);

    it("background.html", async () => {
        await page.goto('http://localhost:4001/demo/background.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/background.png", page);
    }).timeout(30000);

    it("transparency.html", async () => {
        await page.goto('http://localhost:4001/demo/transparency.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/transparency.png", page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            await viewer.setCamera({position: {x: 74.7, y: 6.7, z: 41.4}, quaternion: {x: 0.52, y: -0.50, z: -0.47, w: 0.49}});
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/transparency-nearclipping.png", page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            await viewer.fitToView({viewPreset: ViewPreset.Axon});
            viewer.settings.orderIndependentTransparency = false;
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/transparency-nodepthpeeling.png", page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            viewer.settings.orderIndependentTransparency = true;
            await viewer.icons.add({position: {x:50, y:0, z:40}, iconPath: "../demo/images/todo.png", size: 100, id: 0});
        });
        await compareScreenshots("test/transparency-icons.png", page);
    }).timeout(15000);

    it("tools.html", async () => {
        await page.goto('http://localhost:4001/demo/tools.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/tools.png", page);
    }).timeout(15000);

    it("icons.html", async () => {
        await page.goto('http://localhost:4001/demo/icons.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/icons.png", page);
    }).timeout(15000);

    it("contextmenu.html", async () => {
        await page.goto('http://localhost:4001/demo/contextmenu.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/contextmenu.png", page);
    }).timeout(15000);

    it("screenshot.html", async () => {
        await page.goto('http://localhost:4001/demo/screenshot.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            // @ts-ignore
            await window.makeScreenshot();
        });
        await compareScreenshots("test/screenshot.png", page);
    }).timeout(15000);

    it("Orthographic projection", async () => {
        await page.goto('http://localhost:4001/demo/simple.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            await viewer.setCamera({projectionType: ProjectionType.Ortho});
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/ortho.png", page);

        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            await viewer.setCamera({projectionType: ProjectionType.Perspective});
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/simple.png", page);
    }).timeout(15000);

    it("Orthographic zooming", async () => {
        await page.goto('http://localhost:4001/demo/simple.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            await viewer.setCamera({projectionType: ProjectionType.Ortho});
            // @ts-ignore
            await viewer.tools.zoom._scrollStart({x: 400, y: 300});
            // @ts-ignore
            viewer.tools.zoom.applyZoom(viewer._api.camera, -0.9);
        });
        await waitForModelToBuild(page);

        // small objects (lower lod) should appear and near clipping is adjusted to a chosen zoom point
        await compareScreenshots("test/ortho-zoom.png", page);
    }).timeout(15000);

    it("Logarithmic depth", async () => {
        await page.goto('http://localhost:4001/demo/simple.html');
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            viewer.settings.logarithmicDepthBuffer = true;
            await viewer.setCamera({position: {x: 73.58, y: -0.301, z: 47.39}});
        });
        await waitForModelToBuild(page);
        await compareScreenshots("test/logdepth.png", page);
    }).timeout(15000);

    it("compass.html", async () => {
        await page.goto('http://localhost:4001/packages/CompassPlugin/compass.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/compass.png", page);
    }).timeout(15000);

    it("locus.html", async () => {
        await page.goto('http://localhost:4001/packages/LocusPlugin/demo/locus.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/locus.png", page);
    }).timeout(30000);

    xit("stress-test.html", async () => {
        await page.goto('http://localhost:4001/demo/stress-test.html');
        await page.waitForFunction(() => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            // @ts-ignore Disable rendering because software renderer takes too long
            viewer._api.renderingManager.enabled = false;
            const plugin = viewer.plugins.trimbim as any;
            return plugin.getModelIds().length === 200;
        }, {timeout: 100000});
        await waitForModelToBuild(page);
        await page.evaluate(async () => {
            const viewer = document.getElementsByTagName("webgl-viewer")[0] as WebglViewer;
            // @ts-ignore
            viewer._api.renderingManager.enabled = true;
            // @ts-ignore
            viewer._api.renderingManager.redraw();
        });
        await compareScreenshots("test/stress-test.png", page);
    }).timeout(150000);

    xit("es5.html", async () => {
        await page.goto('http://localhost:4001/demo/es5.html');
        await waitForModelToBuild(page);
        await compareScreenshots("test/es5.png", page);
    }).timeout(15000);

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
    console.log("screenshot1");
    await page.screenshot({ path: path });
    console.log("screenshot2");

    const result = await compareImages(path, referencePath);

    if (result.misMatchPercentage === undefined) throw new Error(`Error matching screenshots ${referencePath} ${JSON.stringify(result)}`);
    else if (result.misMatchPercentage > matchTolerance) throw new Error(`Screenshot mismatch ${referencePath} ${result.misMatchPercentage}%`);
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

export async function waitForModelToBuild(page: Page): Promise<void> {
    await page.waitFor(200); // wait for model to start building
    await page.waitForFunction(() => {
        const viewers = document.getElementsByTagName("webgl-viewer");
        if (viewers.length === 0) return false;

        for (const viewer of Array.from(viewers) as WebglViewer[]) {
            viewer.settings.animationTime = 0;
            const trimbim = viewer.plugins.trimbim as any;
            if (trimbim) {
                if (trimbim.getModelIds().length === 0) return false;
                for (const modelId of trimbim.getModelIds())
                    if (trimbim.getModel(modelId).isBuilding()) return false;
            }
            const potree = viewer.plugins.potree as any;
            if (potree && potree.isLoading()) return false;
        }
        return true;
    }, {timeout: 150000});
}

export async function createPage(browser: Browser, onError: (error?: Error) => void): Promise<Page> {
    const page = await browser.newPage();

    page.on("error", error => onError(error));
    page.on("pageerror", error => onError(error));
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
