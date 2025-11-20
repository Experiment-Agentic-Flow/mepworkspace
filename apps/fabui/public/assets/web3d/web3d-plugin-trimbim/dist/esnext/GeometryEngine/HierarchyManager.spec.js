import { getTestModel } from "./ModelLoading.spec.js";
import { HierarchyManager } from "./HierarchyManager.js";
import { expect } from "chai";
import { HierarchyType } from "../TrimBim_generated/index.js";
describe("HierarchyManager", () => {
    let model;
    let hierarchyManager;
    before(async () => {
        model = await getTestModel("HierachySample02.skp.trb");
    });
    beforeEach(() => {
        hierarchyManager = new HierarchyManager(model);
    });
    it("direct parents can be found", () => {
        expect(hierarchyManager.getDirectParents(8)).eql(6);
        expect(hierarchyManager.getDirectParents(6)).eql(1);
        expect(hierarchyManager.getDirectParents(1)).undefined;
    });
    it("should return hierarchy prphans", () => {
        expect(hierarchyManager.getOrphans([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16])).eql([0]);
    });
    it("should return hierarchy roots", () => {
        expect(hierarchyManager.getRoots()).eql([1, 9]);
        expect(hierarchyManager.getRoots(HierarchyType.Group)).eql([1, 9]);
        expect(hierarchyManager.getRoots(HierarchyType.ElementAssembly)).eql([]);
    });
    it("hierarchy roots can be found", () => {
        expect(hierarchyManager.getParents([], HierarchyType.Group)).eql([]);
        expect(hierarchyManager.getParents([8], HierarchyType.Group)).eql([6]);
        expect(hierarchyManager.getParents([8], HierarchyType.Group, true)).eql([6, 1]);
        expect(hierarchyManager.getParents([6], HierarchyType.Group)).eql([1]);
        expect(hierarchyManager.getParents([1], HierarchyType.Group)).eql([]);
        expect(hierarchyManager.getParents([16], HierarchyType.Group)).eql([14]);
        expect(hierarchyManager.getParents([16], HierarchyType.Group, true)).eql([14, 9]);
        expect(hierarchyManager.getParents([16, 8], HierarchyType.Group)).eql([14, 6]);
        expect(hierarchyManager.getParents([16, 8, 6, 1], HierarchyType.Group)).eql([14, 6, 1]);
        expect(hierarchyManager.getParents([16, 8, 6, 1])).eql([14, 6, 1]);
        expect(hierarchyManager.getParents([16, 8, 6, 1], HierarchyType.ElementAssembly)).eql([]);
        expect(hierarchyManager.getParents([8], HierarchyType.Group, true, true)).eql([]);
        expect(hierarchyManager.getParents([3, 4, 5, 7, 8], HierarchyType.Group, true, true)).eql([2, 6, 1]);
    });
    it("should return hierarchy children", () => {
        expect(hierarchyManager.getChildren([1], undefined, false)).eql([2, 6]);
        expect(hierarchyManager.getChildren([1], undefined, true)).eql([2, 3, 4, 5, 6, 7, 8]);
        expect(hierarchyManager.getChildren([1], HierarchyType.ElementAssembly, true)).eql([]);
        expect(hierarchyManager.getChildren([1], HierarchyType.Group, true)).eql([2, 3, 4, 5, 6, 7, 8]);
    });
});
//# sourceMappingURL=HierarchyManager.spec.js.map