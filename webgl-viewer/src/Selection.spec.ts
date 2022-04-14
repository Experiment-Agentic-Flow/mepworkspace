import { expect } from "chai";
import { Selection } from "./Selection";
import { EventDispatcher } from "./EventDispatcher";
import { SelectionEventDetail } from "./common";

describe("Selection", () => {
    let selection: Selection;
    let listenerCalled: boolean;
    let dispatcherCount: number;

    beforeEach(() => {
        selection = new Selection();
        selection.startSelectionEventEmitter(new MockEventDispatcher());
        selection.subscribe(() => listenerCalled = true);
        listenerCalled = false;
        dispatcherCount = undefined;
    });

    afterEach(() => {
        expect(listenerCalled).to.be.true;
        expect(dispatcherCount).to.not.be.undefined;
    });

    it("selection can be set", () => {
        selection.set("aaa", [1, 2]);
        selection.set("aaa", [3, 4]);
        selection.set("bbb", [5, 6]);
        expect(selection.get("aaa")).to.eql([3, 4]);
        expect(selection.get("bbb")).to.eql([5, 6]);
        expect(dispatcherCount).to.be.equal(4);
    });

    it("selection can be setOnly", () => {
        selection.setOnly("aaa", [1, 2]);
        selection.setOnly("aaa", [3, 4]);
        selection.setOnly("bbb", [5, 6]);
        expect(selection.get("aaa")).to.eql(undefined);
        expect(selection.get("bbb")).to.eql([5, 6]);
    });

    it("selection can be added", () => {
        selection.add("aaa", [1, 2]);
        selection.add("aaa", [2, 3, 4]);
        selection.add("bbb", [5, 6]);
        expect(selection.get("aaa")).to.eql([1, 2, 3, 4]);
        expect(selection.get("bbb")).to.eql([5, 6]);
    });

    it("selection can be subtracted", () => {
        selection.add("aaa", [1, 2, 3, 4]);
        selection.subtract("aaa", [3, 4, 5]);
        selection.subtract("bbb", [5, 6]);
        expect(selection.get("aaa")).to.eql([1, 2]);
        expect(selection.get("bbb")).to.eql(undefined);
    });

    it("selection can be deleted", () => {
        selection.add("zzz", [1]);
        selection.add("aaa", [1, 2, 3, 4]);
        selection.delete("aaa");
        selection.delete("bbb");
        expect(selection.get("aaa")).to.eql(undefined);
        expect(selection.get("bbb")).to.eql(undefined);
        expect(selection.get("zzz")).to.eql([1]);
    });

    it("selection can be cleared", () => {
        selection.add("aaa", [1]);
        selection.add("bbb", [1, 2, 3, 4]);
        selection.clear();
        expect(selection.get("aaa")).to.eql(undefined);
        expect(selection.get("bbb")).to.eql(undefined);
        expect(selection.size).to.eql(0);
        expect(dispatcherCount).to.be.equal(0);
    });

    class MockEventDispatcher extends EventDispatcher {
        constructor() {
            super(null);
        }

        override selected(detail: SelectionEventDetail): void {
            dispatcherCount = detail.count;
        }
    }
});
