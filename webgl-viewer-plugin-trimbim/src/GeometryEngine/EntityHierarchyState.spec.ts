import {getTestModel} from "./ModelLoading.spec";
import {HierarchyManager} from "./HierarchyManager";
import {expect} from "chai";
import {EntityHierarchyState} from "./EntityHierarchyState";
import {TrimbimPickPriority} from "../common";
import {Model} from "../TrimBim_generated";

describe("EntityHierarchyState", () => {

    let model: Model;
    let hierarchyManager: HierarchyManager;
    let hierarchyState: EntityHierarchyState;

    before(async () => {
        model = await getTestModel("HierachySample02.skp.trb");
    });

    beforeEach(() => {
        hierarchyManager = new MockHierarchyManager(model);
        hierarchyState = new EntityHierarchyState(model, hierarchyManager);
    });

    it("selection is propagated through hierarchy", () => {
        hierarchyState.setSelected(1, true);
        expect(hierarchyState.isSelectedByHierarchy(8)).true;

        expect(hierarchyState.isSelectedByHierarchy(6)).true;
        expect(hierarchyState.isSelectedByHierarchy(1)).true;

        expect(hierarchyState.isSelectedByHierarchy(5)).false;
        expect(hierarchyState.isSelectedByHierarchy(2)).false;
    });

    it("selection is propagated through hierarchy2", () => {
        hierarchyState.setSelected(2, true);
        expect(hierarchyState.isSelectedByHierarchy(8)).true;

        expect(hierarchyState.isSelectedByHierarchy(6)).false;
        expect(hierarchyState.isSelectedByHierarchy(1)).false;

        expect(hierarchyState.isSelectedByHierarchy(5)).true;
        expect(hierarchyState.isSelectedByHierarchy(2)).true;
    });

    it("selection is propagated through multiple branches", () => {
        hierarchyState.setSelected(1, true);
        hierarchyState.setSelected(2, true);
        expect(hierarchyState.isSelectedByHierarchy(8)).true;

        expect(hierarchyState.isSelectedByHierarchy(6)).true;
        expect(hierarchyState.isSelectedByHierarchy(1)).true;

        expect(hierarchyState.isSelectedByHierarchy(5)).true;
        expect(hierarchyState.isSelectedByHierarchy(2)).true;
    });

    it("selection is propagated directly", () => {
        hierarchyState.setSelected(5, true);
        hierarchyState.setSelected(6, true);
        expect(hierarchyState.isSelectedByHierarchy(8)).true;

        expect(hierarchyState.isSelectedByHierarchy(6)).true;
        expect(hierarchyState.isSelectedByHierarchy(1)).false;

        expect(hierarchyState.isSelectedByHierarchy(5)).true;
        expect(hierarchyState.isSelectedByHierarchy(2)).false;
    });

    it("direct selection", () => {
        hierarchyState.setSelected(8, true);
        expect(hierarchyState.isSelectedByHierarchy(8)).true;

        expect(hierarchyState.isSelectedByHierarchy(6)).false;
        expect(hierarchyState.isSelectedByHierarchy(1)).false;

        expect(hierarchyState.isSelectedByHierarchy(5)).false;
        expect(hierarchyState.isSelectedByHierarchy(2)).false;
    });

    it("visibility is propagated through hierarchy", () => {
        hierarchyState.setVisible(1, false);
        expect(hierarchyState.isVisibleByHierarchy(8)).false;

        expect(hierarchyState.isVisibleByHierarchy(6)).false;
        expect(hierarchyState.isVisibleByHierarchy(1)).false;

        expect(hierarchyState.isVisibleByHierarchy(5)).true;
        expect(hierarchyState.isVisibleByHierarchy(2)).true;
    });

    it("pick priority is propagated through hierarchy", () => {
        hierarchyState.setPickPriority(1, TrimbimPickPriority.NO_PICK);
        expect(hierarchyState.getPickPriorityByHierarchy(8)).equal(TrimbimPickPriority.NO_PICK);

        expect(hierarchyState.getPickPriorityByHierarchy(6)).equal(TrimbimPickPriority.NO_PICK);
        expect(hierarchyState.getPickPriorityByHierarchy(1)).equal(TrimbimPickPriority.NO_PICK);

        expect(hierarchyState.getPickPriorityByHierarchy(5)).equal(TrimbimPickPriority.NORMAL);
        expect(hierarchyState.getPickPriorityByHierarchy(2)).equal(TrimbimPickPriority.NORMAL);
    });
});

class MockHierarchyManager extends HierarchyManager {
    protected override createCache(): void {
        this.childToParents = [];
        this.childToParents[8] = [6, 5];
        this.childToParents[6] = 1;
        this.childToParents[5] = [2];
    }
}
