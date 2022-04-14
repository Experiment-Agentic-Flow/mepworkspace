/// <reference types="node" />
import { Browser, Frame, Page } from "puppeteer";
import { Server } from "http";
export declare function compareScreenshots(referencePath: string, page: Page, matchTolerance?: number): Promise<void>;
export declare function launchServer(): Server;
export declare function launchBrowser(): Promise<Browser>;
export declare function waitForModelToBuild(page: Page | Frame, modelsCount?: number): Promise<void>;
export declare function createPage(browser: Browser, onError: (error?: Error) => void): Promise<Page>;
