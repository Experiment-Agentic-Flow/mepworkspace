import { expect } from "chai";
import { Model } from "./Model.js";
describe("Model", () => {
    it("should initialize", () => {
        const model = new TestableModel("test");
        expect(model.modelId).to.equal("test");
    });
});
export class TestableModel extends Model {
}
//# sourceMappingURL=Model.spec.js.map