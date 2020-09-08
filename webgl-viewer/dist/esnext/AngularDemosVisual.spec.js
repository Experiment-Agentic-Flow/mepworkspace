import * as puppeteerModule from "puppeteer";
// @ts-ignore puppeteer is built for commonjs modules
const puppeteer = puppeteerModule.default;
import * as child_process from "child_process";
import { compareScreenshots, createPage, waitForModelToBuild } from "./DemosVisual.spec";
import { createServer } from "http-server";
import * as rimraf from "rimraf";
// @ts-ignore
const exec = child_process.default.exec;
describe("AngularDemosVisual", () => {
    let browser;
    let page;
    before(async () => {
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
    it("angular", async () => {
        await testAngular("demo/angular", page, browser, "test/angular.png");
    }).timeout(200000);
    it("angular-amd", async () => {
        await testAngular("demo/angular-amd", page, browser, "test/angular-amd.png");
    }).timeout(200000);
    it("angularjs", async () => {
        await npmInstall("demo/angularjs");
        const server = createServer({ root: "demo" });
        try {
            server.listen(4200);
            await validatePage("http://localhost:4200/angularjs", page, browser, "test/angularjs.png");
        }
        finally {
            server.close();
        }
    }).timeout(200000);
    after(async () => {
        await browser.close();
    });
});
async function execute(cmd, path) {
    return new Promise((resolve, reject) => {
        const process = exec(cmd, { cwd: path });
        process.on("exit", (code) => {
            if (code !== 0)
                reject(new Error("Process exit code " + code));
            else
                resolve();
        });
        process.stderr.on("data", (data) => console.error(data));
        process.stdout.on("data", (data) => {
            // tslint:disable-next-line:no-console
            console.log(data);
        });
    });
}
async function npmInstall(path) {
    rimraf.sync(path + "/node_modules/@technology");
    await execute("npm install", path);
}
async function validatePage(url, page, browser, referencePath) {
    await page.goto(url);
    await waitForModelToBuild(page);
    await compareScreenshots(referencePath, page);
}
async function testAngular(path, page, browser, referencePath) {
    await npmInstall(path);
    return new Promise((resolve, reject) => {
        const process = exec("npm run start", { cwd: path });
        process.on("exit", (code) => {
            if (code && code !== 0)
                reject(new Error("Process exit code " + code));
        });
        process.stderr.on("data", (data) => console.error(data));
        process.stdout.on("data", (data) => {
            // tslint:disable-next-line:no-console
            console.log(data);
            if (data.includes("Compiled")) {
                validatePage("http://localhost:4200", page, browser, referencePath)
                    .then(() => resolve())
                    .catch((error) => reject(error))
                    .finally(() => { process.kill('SIGINT'); process.kill('SIGTERM'); });
            }
        });
    });
}
//# sourceMappingURL=AngularDemosVisual.spec.js.map