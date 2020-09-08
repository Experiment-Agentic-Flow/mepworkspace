import { ModelState } from "./ModelState";
import { expect } from "chai";
describe("ModelState", () => {
    let state;
    before(async () => {
        state = new ModelState(10);
    });
    it("selection state is stored", () => {
        expect(state.isSelected(1)).to.be.false;
        state.setSelection(true, [1, 2]);
        expect(state.isSelected(1)).to.be.true;
        expect(state.isSelected(2)).to.be.true;
        expect(state.isSelected(3)).to.be.false;
        state.setSelection(false, [1]);
        expect(state.isSelected(1)).to.be.false;
    });
    it("selection can be cleared", () => {
        state.setSelection(true, [1, 2]);
        state.clearSelection();
        expect(state.isSelected(1)).to.be.false;
    });
    it("visibility state is stored", () => {
        expect(state.isVisible(1)).to.be.true;
        state.setVisibility(false, [1, 2]);
        expect(state.isVisible(1)).to.be.false;
        expect(state.isVisible(2)).to.be.false;
        expect(state.isVisible(3)).to.be.true;
        state.setVisibility(false, [1]);
        expect(state.isVisible(1)).to.be.false;
    });
    it("visibility can be reset", () => {
        state.setVisibility(false, [1]);
        state.resetVisibility();
        expect(state.isVisible(1)).to.be.true;
    });
    it("pick priority state is stored", () => {
        expect(state.getPickPriority(2)).to.eq(0 /* NORMAL */);
        state.setPickPriority(2 /* NO_PICK */, [1, 2]);
        state.setPickPriority(1 /* HIGH */, [2]);
        expect(state.getPickPriority(1)).to.eq(2 /* NO_PICK */);
        expect(state.getPickPriority(2)).to.eq(1 /* HIGH */);
        expect(state.getPickPriority(3)).to.eq(0 /* NORMAL */);
    });
    it("pick priority can be reset", () => {
        state.setPickPriority(1 /* HIGH */, [1]);
        state.resetPickPriority();
        expect(state.getPickPriority(1)).to.eq(0 /* NORMAL */);
    });
});
//# sourceMappingURL=ModelState.spec.js.map