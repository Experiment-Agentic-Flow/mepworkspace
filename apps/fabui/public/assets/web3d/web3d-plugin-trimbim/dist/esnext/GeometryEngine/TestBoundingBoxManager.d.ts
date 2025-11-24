import { BoundingBoxManager } from "./BoundingBoxManager.js";
import { Model } from "../TrimBim_generated/index.js";
import { TestFailure } from "../public-interfaces.js";
export declare class TestBoundingBoxManager extends BoundingBoxManager {
    private testFailure;
    constructor(model: Model, testFailure: TestFailure);
    getSize(instanceId: number): number;
}
