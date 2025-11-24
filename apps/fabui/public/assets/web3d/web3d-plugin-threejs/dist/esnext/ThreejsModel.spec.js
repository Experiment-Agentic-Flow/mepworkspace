import { expect } from "chai";
import { Box3, BoxGeometry, Mesh, Vector3 } from "three";
import { ThreejsModel } from "./ThreejsModel.js";
import { compareScreenshots, createPage, launchBrowser, waitForModelsToFullyRender, launchServer } from "@technology/web3d/dist/esnext/Helpers/test-utils.js";
describe("ThreejsModel", () => {
    let server;
    let browser;
    let page;
    before(function (done) {
        server = launchServer();
        (async () => {
            browser = await launchBrowser();
            page = await createPage(browser, done);
            done();
        })();
    });
    it("should initialize", () => {
        const model = new ThreejsModel({});
        expect(model.modelId).to.equal("threejs");
    });
    it("should calculate bounding box correctly", () => {
        const model = new ThreejsModel({});
        const geometry = new BoxGeometry(2, 2, 2);
        const cube = new Mesh(geometry);
        model.add(cube);
        const bb = model.getModelBoundingBox();
        expect(bb).to.deep.equal(new Box3(new Vector3(-1, -1, -1), new Vector3(1, 1, 1)));
    });
    it("should calculate bounding box hierarchically", () => {
        const model = new ThreejsModel({});
        const cube1 = new Mesh(new BoxGeometry(4, 4, 4));
        const cube2 = new Mesh(new BoxGeometry(2, 2, 2));
        const cube3 = new Mesh(new BoxGeometry(2, 2, 2));
        cube2.position.set(10, 0, 0);
        cube3.position.set(0, -5, 0);
        cube1.add(cube2);
        model.add(cube1, cube3);
        const bb = model.getModelBoundingBox();
        expect(bb).to.deep.equal(new Box3(new Vector3(-2, -6, -2), new Vector3(11, 2, 2)));
    });
    it("Dash line generation", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-threejs/demo/threejs-dash-line-test.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("test/dash-line.png", page);
    });
    after(async () => {
        await page.close();
        await browser.close();
        server.close();
    });
});
//# sourceMappingURL=ThreejsModel.spec.js.map