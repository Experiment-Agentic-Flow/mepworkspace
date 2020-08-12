import { Browser, Page } from "puppeteer";
export declare function compareScreenshots(referencePath: string, page: Page, matchTolerance?: number): Promise<void>;
export declare function waitForModelToBuild(page: Page): Promise<void>;
export declare function createPage(browser: Browser, onError: (error?: Error) => void): Promise<Page>;
