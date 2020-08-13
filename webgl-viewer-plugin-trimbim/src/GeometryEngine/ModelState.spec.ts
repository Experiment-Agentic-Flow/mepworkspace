import { ModelState } from "./ModelState";
import { expect } from "chai";
import { TrimbimPickPriority } from "../interfaces";

describe("ModelState", () => {
    let state: ModelState;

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
        expect(state.getPickPriority(2)).to.eq(TrimbimPickPriority.NORMAL);
        state.setPickPriority(TrimbimPickPriority.NO_PICK, [1, 2]);
        state.setPickPriority(TrimbimPickPriority.HIGH, [2]);
        expect(state.getPickPriority(1)).to.eq(TrimbimPickPriority.NO_PICK);
        expect(state.getPickPriority(2)).to.eq(TrimbimPickPriority.HIGH);
        expect(state.getPickPriority(3)).to.eq(TrimbimPickPriority.NORMAL);
    });

    it("pick priority can be reset", () => {
        state.setPickPriority(TrimbimPickPriority.HIGH, [1]);
        state.resetPickPriority();
        expect(state.getPickPriority(1)).to.eq(TrimbimPickPriority.NORMAL);
    });
});
