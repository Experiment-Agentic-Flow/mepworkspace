import { compareArraysApprox, compareScreenshots, createPage, launchBrowser, launchServer, waitForModelsToFullyRender } from "@technology/web3d/dist/esnext/Helpers/test-utils.js";
import { Quaternion, Vector3 } from "three";
import { expect } from "chai";
describe("ThreejsVisual", () => {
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
    it("threejs.html", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-threejs/demo/threejs.html");
        await page.evaluate(() => {
            // @ts-ignore
            window.animating = false;
        });
        await compareScreenshots("packages/web3d-plugin-threejs/test/threejs.png", page);
    });
    it("threejs-icon.html", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-threejs/demo/threejs-icon.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-threejs/test/threejs-icon.png", page);
    });
    it("threejs-mesh.html", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-threejs/demo/threejs-mesh.html");
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-threejs/test/threejs-mesh.png", page);
    });
    it("threejs-texture-atlas.html", async () => {
        await page.goto('http://localhost:4001/packages/web3d-plugin-threejs/demo/threejs-texture-atlas.html');
        await waitForModelsToFullyRender(page);
        const uvs = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            const imageBillboards = model.root.children.find(c => c.name === 'imageBillboards');
            const textBillboards = model.root.children.find(c => c.name === 'textBillboards');
            viewer.selection.set(model.modelId, [imageBillboards.id, textBillboards.id]);
            // @ts-ignore
            const imageUvs = imageBillboards?.geometry?.attributes?.pointUv?.array;
            // @ts-ignore
            const textUvs = textBillboards?.geometry?.attributes?.pointUv?.array;
            return {
                imageBillboards: imageUvs ? [...imageUvs] : undefined,
                textBillboards: textUvs ? [...textUvs] : undefined,
            };
        });
        compareArraysApprox(uvs.imageBillboards, [
            0, 0, 0.103, 0.103,
            0.105, 0, 0.207, 0.103,
            0.210, 0, 0.998, 0.395,
        ], 0.01);
        compareArraysApprox(uvs.textBillboards, [
            0, 0, 0.437, 0.077,
            0.443, 0, 0.662, 0.071,
            0.668, 0, 0.994, 0.080,
        ], 0.01);
        await compareScreenshots("packages/web3d-plugin-threejs/test/threejs-texture-atlas.png", page, 0.09);
        const atlasCount = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            const urls = ['../../../demo/images/todo.png', '../../../demo/images/todo2.png'];
            // 13 images dont fit into single atlas, so 2 should be created
            for (let i = 0; i < 13; i++)
                urls.push('../../../demo/images/skybox-equirectangular.jpg');
            // @ts-ignore
            const points = await window.imageBillboardsDemo(urls);
            // Selection pass should take multiatlas into account
            viewer.selection.set(model.modelId, [points.id]);
            viewer.camera.position = new Vector3(8.859966446908707, -1.0381917167298447, 3.215484868587275);
            viewer.camera.quaternion = new Quaternion(0.3309497755914186, -0.24821175832702527, -0.5462507286832614, 0.728335987355562);
            return points.material.length;
        });
        expect(atlasCount).equal(2);
        await compareScreenshots("packages/web3d-plugin-threejs/test/threejs-texture-multiatlas.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            // hightlight element from second atlas only
            model._highlight(model.root.children[2].id, [{ start: 12, count: 1 }]);
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-threejs/test/threejs-texture-multiatlas2.png", page);
        await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            // highlight both atlases with single group, internally it should be split into 2 groups
            model._highlight(model.root.children[2].id, [{ start: 11, count: 3 }]);
        });
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-threejs/test/threejs-texture-multiatlas3.png", page);
    });
    it("Mesh material transparency and opacity can be changed on the fly", async () => {
        await page.goto("http://localhost:4001/packages/web3d-plugin-threejs/demo/threejs-mesh.html");
        await waitForModelsToFullyRender(page);
        const opacity1 = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            const mesh = model.root.children[0];
            const clone = mesh.clone();
            clone.position.z = 0.3;
            model.add(clone);
            const material = mesh.material;
            return material.opacity;
        });
        expect(opacity1).to.equal(1);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-threejs/test/threejs-mesh-opaque.png", page);
        const opacity2 = await page.evaluate(async () => {
            const viewer = document.querySelector("web3d-viewer");
            const model = viewer.getModels()[0];
            const mesh = model.root.children[0];
            const material = mesh.material;
            material.transparent = true;
            material.opacity = 0.5;
            return material.opacity;
        });
        expect(opacity2).to.equal(0.5);
        await waitForModelsToFullyRender(page);
        await compareScreenshots("packages/web3d-plugin-threejs/test/threejs-mesh-transparent.png", page);
    });
    after(async () => {
        await browser.close();
        server.close();
    });
});
//# sourceMappingURL=ThreejsVisual.spec.js.map