import * as puppeteerModule from "puppeteer";
// @ts-ignore puppeteer is built for commonjs modules
const puppeteer = puppeteerModule.default;
import { Browser, Page } from "puppeteer";
import * as child_process from "child_process";
import { ChildProcess } from "child_process";
import { compareScreenshots, createPage, waitForModelToBuild } from "./DemosVisual.spec";
import { createServer } from "http-server";
import { Server } from "http";
import * as rimraf from "rimraf";
// @ts-ignore
const exec = child_process.default.exec;


describe("AngularDemosVisual", () => {

    let browser: Browser;
    let page: Page;

    before(async () => {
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

    it("angular", async () => {
        await testAngular("demo/angular", page, browser, "test/angular.png");
    }).timeout(200000);

    it("angular-amd", async () => {
        await testAngular("demo/angular-amd", page, browser, "test/angular-amd.png");
    }).timeout(200000);

    it("angularjs", async () => {
        await npmInstall("demo/angularjs");
        const server = createServer({ root: "demo" }) as Server;
        try {
            server.listen(4200);
            await validatePage("http://localhost:4200/angularjs", page, browser, "test/angularjs.png");
        } finally {
            server.close();
        }
    }).timeout(200000);

    after(async () => {
        await browser.close();
    });
});

async function execute(cmd: string, path: string): Promise<void> {
    return new Promise((resolve: () => void, reject: (error: Error) => void) => {
        const process = exec(cmd, { cwd: path }) as ChildProcess;
        process.on("exit", (code: number) => {
            if (code !== 0) reject(new Error("Process exit code " + code));
            else resolve();
        });
        process.stderr.on("data", (data: string) => console.error(data));
        process.stdout.on("data", (data: string) => {
            // tslint:disable-next-line:no-console
            console.log(data);
        });
    });
}

async function npmInstall(path: string): Promise<void> {
    rimraf.sync(path + "/node_modules/@technology");
    await execute("npm install", path);
}

async function validatePage(url: string, page: Page, browser: Browser, referencePath: string): Promise<void> {
    await page.goto(url);
    await waitForModelToBuild(page);
    await compareScreenshots(referencePath, page);
}

async function testAngular(path: string, page: Page, browser: Browser, referencePath: string): Promise<void> {
    await npmInstall(path);

    return new Promise((resolve, reject) => {
        const process = exec("npm run start", {cwd: path}) as ChildProcess;
        process.on("exit", (code: number) => {
            if (code && code !== 0) reject(new Error("Process exit code " + code));
        });
        process.stderr.on("data", (data: string) => console.error(data));
        process.stdout.on("data", (data: string) => {
            // tslint:disable-next-line:no-console
            console.log(data);
            if (data.includes("Compiled")) {
                    validatePage("http://localhost:4200", page, browser, referencePath)
                        .then(() => resolve())
                        .catch((error: Error) => reject(error))
                        .finally(() => { process.kill('SIGINT'); process.kill('SIGTERM'); });
            }
        });
    });
}
