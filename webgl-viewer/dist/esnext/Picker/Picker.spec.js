import { createPage, launchBrowser, launchServer, waitForModelToBuild } from "../DemosVisual.spec";
import { Quaternion, Vector2, Vector3 } from "three";
import { expect } from "chai";
describe("Picker", () => {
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
    it("GPU picking", async () => {
        await page.goto('http://localhost:4001/demo/simple.html');
        await waitForModelToBuild(page);
        await expectPick(page, new Vector2(0.5, 0.5), true, 50, new Vector3(36.584, 10.929, 22.120)); // Random point on model
        await expectPick(page, new Vector2(0.6, 0.47), true, 50, new Vector3(68.439, 0.063, 34.764)); // Random point on model
        await expectPick(page, new Vector2(0, 0), true, 50, undefined); // Point definitely off model
    });
    it("GPU picking snaps", async () => {
        await page.goto('http://localhost:4001/demo/simple.html');
        await waitForModelToBuild(page);
        await expectPick(page, new Vector2(0.56875, 0.36167), true, 50, new Vector3(58.741, 3.888, 45.231)); // Point slightly off model (snapping)
        await expectPick(page, new Vector2(0.56875, 0.36167), true, 0, undefined); // Point slightly off model (no snapping)
    });
    it("GPU picking is similar to ray picking", async () => {
        await page.goto('http://localhost:4001/demo/simple.html');
        await waitForModelToBuild(page);
        await comparePicks(page, new Vector2(0.5, 0.5), 0, 0.5);
        await comparePicks(page, new Vector2(0.55, 0.48), 0, 0.5);
        await comparePicks(page, new Vector2(0.6, 0.52), 0, 0.5);
        await comparePicks(page, new Vector2(0, 0), 0, 0.5);
        await comparePicks(page, new Vector2(0.1, 0.1), 0, 0.5);
        // Zoom in closer:
        await page.evaluate(async () => {
            const viewer = document.querySelector("webgl-viewer");
            await viewer.camera.animate(new Vector3(59.99677236790306, 4.907222953397999, 27.85199225962616), new Quaternion(0.5819136563656664, 0.6152952650620375, 0.38635855879304964, 0.36539745124280204), undefined, 0);
        });
        await waitForModelToBuild(page);
        await comparePicks(page, new Vector2(0.5, 0.5), 0, 0.2);
        await comparePicks(page, new Vector2(0.55, 0.48), 0, 0.2);
        await comparePicks(page, new Vector2(0.6, 0.52), 0, 0.2);
        await comparePicks(page, new Vector2(0, 0), 0, 0.2);
        await comparePicks(page, new Vector2(0.1, 0.1), 0, 0.2);
    });
    after(async () => {
        await browser.close();
        server.close();
    });
});
const pick = async (page, normalisedCoords, navigation, tolerance) => {
    return await page.evaluate(async (normalisedCoords, navigation, tolerance) => {
        const viewer = document.querySelector("webgl-viewer");
        if (navigation)
            viewer.settings.navigationSnapDistance = tolerance;
        else
            viewer.settings.snapDistance = tolerance;
        // @ts-ignore
        const canvas = viewer._api.renderingManager.renderer.domElement;
        const size = new Vector2(canvas.width, canvas.height);
        const pickCoords = size.multiply(normalisedCoords).divideScalar(devicePixelRatio);
        // @ts-ignore
        const picker = viewer._api.picker;
        if (navigation)
            return picker.pickForNavigation(pickCoords);
        else {
            const intersection = await picker.pick(pickCoords, undefined);
            return intersection ? intersection.point : undefined;
        }
    }, normalisedCoords, navigation, tolerance);
};
const expectPick = async (page, normalisedCoords, gpuPicking, tolerance, expected) => {
    const point = await pick(page, normalisedCoords, gpuPicking, tolerance);
    if (expected) {
        expect(point).to.not.be.undefined;
        expect(expected.distanceTo(point)).to.be.lessThan(0.1);
    }
    else {
        expect(point).to.be.undefined;
    }
};
const comparePicks = async (page, normalisedCoords, pickTolerance, resultTolerance) => {
    const rayPoint = await pick(page, normalisedCoords, false, pickTolerance);
    const gpuPoint = await pick(page, normalisedCoords, true, pickTolerance);
    if (!rayPoint)
        expect(gpuPoint).to.be.undefined;
    else {
        expect(gpuPoint).to.not.be.undefined;
        new Vector3().copy(rayPoint).distanceTo(gpuPoint);
        expect(new Vector3().copy(rayPoint).distanceTo(gpuPoint)).to.be.lessThan(resultTolerance);
    }
};
//# sourceMappingURL=Picker.spec.js.map