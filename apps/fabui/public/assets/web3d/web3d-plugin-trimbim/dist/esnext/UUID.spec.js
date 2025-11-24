import { UUID } from "./UUID.js";
import { expect } from "chai";
describe("UUID", () => {
    it("should be able to read msGuids", () => {
        const uuid = new UUID({ msGuid: "e0164c0c-0cf7-4c3d-bde3-ef84027d925b" });
        expect(uuid.ifcGuid).to.equal("3W5amC3FTCFRtZxuG2VP9R");
    });
});
//# sourceMappingURL=UUID.spec.js.map