import { expect } from "chai";
import puppeteer from "puppeteer";
import puppeteerOld from "puppeteer-old";
import fs from "fs";
import resemble from "resemblejs";
import { createServer } from "http-server";
import { sharedArrayBufferHeaders, wasmMimeFix } from "./http-utils.js";
import { btoa, atob } from "node:buffer";
// Fix functions that are broken in the jsdom package. Otherwise, such tests will fail in Node even if they work in a browser environment:
global.atob = atob;
global.btoa = btoa;
// To generate screenshot references set this to true and run tests
export const generateReferences = false;
export async function compareScreenshots(referencePath, page, matchTolerance = 0) {
    await page.evaluate(() => {
        // remove all control elements from the page as font rendering is not consistent across platforms
        for (const controls of Array.from(document.getElementsByClassName("controls")))
            controls.style.display = "none";
    });
    if (generateReferences)
        await page.screenshot({ path: referencePath });
    const path = `${referencePath}.actual.png`;
    await page.screenshot({ path: path });
    const result = await compareImages(path, referencePath);
    if (result.misMatchPercentage === undefined)
        throw new Error(`Error matching screenshots ${referencePath} ${JSON.stringify(result)}`);
    else if (Number(result.misMatchPercentage) > matchTolerance)
        throw new Error(`Screenshot mismatch ${referencePath} ${result.misMatchPercentage}%`);
    else
        fs.unlink(path, () => Promise.resolve());
}
async function compareImages(path, referencePath) {
    return new Promise((resolve) => {
        const imageAnalysis = resemble(path);
        imageAnalysis.compareTo(referencePath)
            .ignoreAntialiasing()
            .onComplete(result => resolve(result));
    });
}
export function launchServer() {
    const server = createServer({ root: "./", cors: true, headers: sharedArrayBufferHeaders, before: [wasmMimeFix] });
    server.listen(4001);
    return server;
}
export async function launchBrowserRealGPU() {
    return await puppeteer.launch({ headless: true, protocolTimeout: 1000000 });
}
export async function launchBrowser() {
    return await puppeteerOld.launch({ headless: true, args: ['--no-sandbox'], protocolTimeout: 1000000 });
}
export async function initApiForTesting(page) {
    await page.evaluate(async () => {
        const viewer = document.querySelector("web3d-viewer");
        class DummyPlugin {
            viewer;
            onApi;
            constructor(viewer, onApi) {
                this.viewer = viewer;
                this.onApi = onApi;
            }
            get version() { return this.viewer.plugins.trimbim.version; }
            get name() { return "dummy"; }
            set api(api) { this.onApi(api); }
        }
        viewer.addPlugin(new DummyPlugin(viewer, (api) => window.api = api));
    });
}
export async function waitForModelsToFullyRender(page, minModelsCount = 1, timeout = 150000) {
    // wait for model update start
    // TODO: wait for trimbim model to react to input action, instead of timeout (stabilize tests)
    await waitForTimeout(page, 100);
    await page.waitForFunction(async (modelsCount) => {
        const viewers = document.getElementsByTagName("web3d-viewer");
        if (viewers.length === 0)
            return false;
        for (const viewer of Array.from(viewers)) {
            // disable animation and set stable rendering settings
            viewer.settings.animationTime = 0;
            viewer.settings.progressiveRendering = false;
            viewer.settings.fxaa = true;
            viewer.settings.snapTooltipConfig.enabled = false;
            if (viewer.getModels().length < modelsCount)
                return false;
            const p = viewer.camera.position;
            if (p.x === 0 && p.y === 0 && p.z === 0)
                return false; // camera not updated yet
            for (const model of viewer.getModels()) {
                const isLoading = model.isLoading();
                if (isLoading)
                    return false;
            }
            // wait for buffers to be uploaded to GPU memory and rendered to screen
            await viewer.waitForRender();
        }
        return true;
    }, { timeout: timeout }, minModelsCount);
}
export async function waitForTimeout(page, timeout) {
    await page.evaluate(async (timeout) => {
        await new Promise(resolve => setTimeout(resolve, timeout));
    }, timeout);
}
export async function createPage(browser, onError) {
    const page = await browser.newPage();
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
    page.on("error", error => {
        console.error(error, error.message);
        onError(error);
    });
    page.on("pageerror", error => {
        console.error(error);
        onError(error);
    });
    page.on("console", async (log) => {
        let text = log.text();
        let args = "";
        if (text === "JSHandle@object") {
            const describe = (jsHandle) => jsHandle.executionContext().evaluate((obj) => obj, jsHandle);
            args = await Promise.all(log.args().map(arg => describe(arg)));
        }
        // add location for 404 errors
        if (!log.location().lineNumber)
            text += ` ${log.location().url}`;
        if (log.type() === "error") {
            console.error(`puppeteer: ${text} ${page.url()}`, args);
            onError(new Error(text));
        }
        else {
            console.log(`puppeteer: ${text}`, args);
        }
    });
    return page;
}
export function compareArraysApprox(a, b, tolerance) {
    expect(a).to.be.an("array");
    expect(b).to.be.an("array");
    expect(a.length).to.eq(b.length);
    for (let i = 0; i < a.length; i++)
        expect(a[i]).to.be.approximately(b[i], tolerance);
}
export const eventually = async (page, expectation, options = { repeatCount: 200, timeout: 20 }) => {
    let i = 0;
    let passed = false;
    let lastError = undefined;
    do {
        try {
            await expectation();
            passed = true;
        }
        catch (error) {
            lastError = error;
            await waitForTimeout(page, options.timeout);
        }
        i++;
    } while (!passed && i < options.repeatCount);
    if (!passed && lastError) {
        throw lastError;
    }
};
//# sourceMappingURL=test-utils.js.map