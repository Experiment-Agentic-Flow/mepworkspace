import { ModelState } from "./ModelState.js";
import { expect } from "chai";
describe("ModelState", () => {
    let state;
    before(async () => {
        state = new ModelState(10);
    });
    it("selection state is stored", () => {
        expect(state.isSelected(1)).to.be.false;
        state.setSelected(1, true);
        state.setSelected(2, true);
        expect(state.isSelected(1)).to.be.true;
        expect(state.isSelected(2)).to.be.true;
        expect(state.isSelected(3)).to.be.false;
        state.setSelected(1, false);
        expect(state.isSelected(1)).to.be.false;
    });
    it("selection can be cleared", () => {
        state.setSelected(1, true);
        state.setSelected(2, true);
        state.clearSelection();
        expect(state.isSelected(1)).to.be.false;
    });
    it("visibility state is stored", () => {
        expect(state.isVisible(1)).to.be.false;
        state.setVisible(1, true);
        expect(state.isVisible(1)).to.be.true;
        state.setVisible(1, false);
        state.setVisible(2, false);
        expect(state.isVisible(1)).to.be.false;
        expect(state.isVisible(2)).to.be.false;
        expect(state.isVisible(3)).to.be.false;
        state.setVisible(1, false);
        expect(state.isVisible(1)).to.be.false;
    });
    it("visibility can be reset", () => {
        state.setVisible(1, false);
        state.resetVisibility();
        expect(state.isVisible(1)).to.be.true;
    });
    it("pick priority state is stored", () => {
        expect(state.getPickPriority(2)).to.eq(0 /* TrimbimPickPriority.NORMAL */);
        state.setPickPriority(1, 2 /* TrimbimPickPriority.NO_PICK */);
        state.setPickPriority(2, 1 /* TrimbimPickPriority.HIGH */);
        expect(state.getPickPriority(1)).to.eq(2 /* TrimbimPickPriority.NO_PICK */);
        expect(state.getPickPriority(2)).to.eq(1 /* TrimbimPickPriority.HIGH */);
        expect(state.getPickPriority(3)).to.eq(0 /* TrimbimPickPriority.NORMAL */);
    });
    it("pick priority can be reset", () => {
        state.setPickPriority(1, 1 /* TrimbimPickPriority.HIGH */);
        state.resetPickPriority();
        expect(state.getPickPriority(1)).to.eq(0 /* TrimbimPickPriority.NORMAL */);
    });
});
//# sourceMappingURL=ModelState.spec.js.map