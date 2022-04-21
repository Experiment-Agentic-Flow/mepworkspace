import { AxisAlignedBox3Tree } from "./AxisAlignedBox3Tree";
import { expect } from "chai";
import { BoundingBoxManager } from "./BoundingBoxManager";
import { getTestModel } from "./ModelLoading.spec";
describe("AxisAlignedBox3Tree", () => {
    let tree;
    before(async () => {
        const boundingBoxManager = new BoundingBoxManager(await getTestModel("Column_02_AC15.trb"));
        tree = new AxisAlignedBox3Tree(boundingBoxManager);
    });
    it("should have 13 nodes", () => {
        expect(tree.DataNodeCount()).to.equal(23);
    });
    it("should create a quantized aabb tree", () => {
        const nodes = tree["quantizedAabbTreeNodes"];
        const widthOrValues = nodes.map(node => node["widthOrValue"]);
        expect(widthOrValues).to.deep.equal([
            -45, -19, -9, -3, 9, 10, -5, -3, 18, 13, 22, -9, -5, -3, 17, 12, 0, -3, 21, 11, -25, -13, -7, -3, 15, 20, -3, 4, 14, -5, -3, 2, 3, 1, -11, -5, -3, 16, 19, 6, -5, -3, 8, 5, 7
        ]);
    });
});
//# sourceMappingURL=AxisAlignedBox3Tree.spec.js.map