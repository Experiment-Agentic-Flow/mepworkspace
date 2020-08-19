import { MaterialManager } from "./MaterialManager";
import { getTestModel } from "./ModelLoading.spec";
import { expect } from "chai";
describe("MaterialManager", () => {
    let materialManager;
    let sentMessage;
    before(async () => {
        const model = await getTestModel();
        const postMessage = (message) => (sentMessage = message);
        materialManager = new MaterialManager("", postMessage);
        materialManager.addModelMaterials(model);
    });
    it("should be able to add new materials", function () {
        const material = {
            color: 0xff0000,
            opacity: 1
        };
        // @ts-ignore
        const beforeLength = materialManager.materials.length;
        materialManager.addMaterials([material]);
        // @ts-ignore
        const afterLength = materialManager.materials.length;
        expect(beforeLength).to.equal(afterLength - 1);
        expect(sentMessage.type).to.equal(1 /* UPDATE_MATERIAL */);
        expect(sentMessage.materials[0]).to.have.property("color", 0xff0000);
        expect(sentMessage.materials[0]).to.have.property("opacity", 1);
    });
});
//# sourceMappingURL=MaterialManager.spec.js.map