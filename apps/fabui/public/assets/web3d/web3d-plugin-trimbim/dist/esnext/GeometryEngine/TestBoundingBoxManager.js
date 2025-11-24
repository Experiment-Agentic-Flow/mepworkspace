import { BoundingBoxManager } from "./BoundingBoxManager.js";
/*
 * Used for testing internal failures and error handling, do not use on production
 */
export class TestBoundingBoxManager extends BoundingBoxManager {
    testFailure;
    constructor(model, testFailure) {
        super(model);
        this.testFailure = testFailure;
        if (testFailure === 0 /* TestFailure.FailOnLoad */)
            throw new Error("Testing fail on model load");
    }
    getSize(instanceId) {
        if (this.testFailure === 1 /* TestFailure.FailParsing */) {
            this.testFailure = undefined;
            throw new Error("Testing parsing model");
        }
        return super.getSize(instanceId);
    }
}
//# sourceMappingURL=TestBoundingBoxManager.js.map