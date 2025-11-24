import { expect } from "chai";
import { generateReferences } from "./test-utils.js";
describe("test-utils", () => {
    it("generateReferences must be false", () => {
        // generateReferences must be used only locally
        // This test should avoid accidental commit
        expect(generateReferences).to.be.false;
    });
});
//# sourceMappingURL=test-utils.spec.js.map