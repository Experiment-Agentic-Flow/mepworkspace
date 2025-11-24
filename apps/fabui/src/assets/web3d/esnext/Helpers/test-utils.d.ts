import { Browser, Frame, Page } from "puppeteer";
import { Server } from "http";
export declare const generateReferences = false;
export declare function compareScreenshots(referencePath: string, page: Page, matchTolerance?: number): Promise<void>;
export declare function launchServer(): Server;
export declare function launchBrowserRealGPU(): Promise<Browser>;
export declare function launchBrowser(): Promise<Browser>;
export declare function initApiForTesting(page: Page): Promise<void>;
export declare function waitForModelsToFullyRender(page: Page | Frame, minModelsCount?: number, timeout?: number): Promise<void>;
export declare function waitForTimeout(page: Page | Frame, timeout: number): Promise<void>;
export declare function createPage(browser: Browser, onError: (error?: Error) => void): Promise<Page>;
export declare function compareArraysApprox(a: number[], b: number[], tolerance: number): void;
export declare const eventually: (page: Page, expectation: () => Promise<void>, options?: {
    repeatCount: number;
    timeout: number;
}) => Promise<void>;
