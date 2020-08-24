import { expect } from "chai";
import { DisplayGroup, mergeGroups, subtractGroups } from "./DisplayGroup";

describe("DisplayGroup", () => {
    it("groups are merged correctly", () => {
        const input: DisplayGroup[] = [
            {start: 40, count: 10},
            {start: 0, count: 20},
            {start: 10, count: 20},
            {start: 40, count: 10}
        ];
        expect(mergeGroups(input)).to.eql([ { start: 0, count: 30 }, { start: 40, count: 10 } ]);
    });

    it("empty groups are merged correctly", () => {
        const input: DisplayGroup[] = [];
        expect(mergeGroups(input)).to.eql([]);
    });

    it("zero length groups are merged correctly", () => {
        const input: DisplayGroup[] = [{start: 0, count: 0}, {start: 100, count: 0}];
        expect(mergeGroups(input)).to.eql([{start: 0, count: 0}, {start: 100, count: 0}]);
    });

    it("groups are subtracted correctly", () => {
        const groups: DisplayGroup[] = [
            {start: 0, count: 100}
        ];
        const subtract: DisplayGroup[] = [
            {start: -10, count: 20},
            {start: 50, count: 10},
            {start: 90, count: 20}
        ];

        expect(subtractGroups(groups, subtract)).to.eql([
            {start: 10, count: 40},
            {start: 60, count: 30},
        ]);
    });

    it("infinite groups are subtracted correctly", () => {
        const groups: DisplayGroup[] = [
            {start: 0, count: Infinity}
        ];
        const subtract: DisplayGroup[] = [
            {start: 276, count: 372},
            {start: 0, count: 276}
        ];

        expect(subtractGroups(groups, subtract)).to.eql([
            {start: 648, count: Infinity}
        ]);
    });

    it("groups fully inside subtracts are removed", () => {
        const groups: DisplayGroup[] = [
            {start: 10, count: 10},
            {start: 100, count: 10},
            {start: 1000, count: Infinity}
        ];
        const subtract: DisplayGroup[] = [
            {start: 0, count: 30},
            {start: 100, count: 10},
            {start: 1000, count: Infinity}
        ];

        expect(subtractGroups(groups, subtract)).to.eql([]);
    });

    it("zero length groups are subtracted correctly", () => {
        const groups: DisplayGroup[] = [
            {start: 0, count: 100}
        ];
        const subtract: DisplayGroup[] = [
            {start: 50, count: 0}
        ];

        expect(subtractGroups(groups, subtract)).to.eql([
            {start: 0, count: 100}
        ]);
    });

    it("subtract from multiple ranges", () => {
        const groups: DisplayGroup[] = [
            {start: 0, count: 300},
            {start: 384, count: Infinity}
        ];
        const subtract: DisplayGroup[] = [
            {start: 0, count: 816}
        ];

        expect(subtractGroups(groups, subtract)).to.eql([
            {start: 816, count: Infinity}
        ]);
    });

    it("empty groups are subtracted correctly", () => {
        expect(subtractGroups([], [{start:1, count: 2}])).to.eql([]);
        expect(subtractGroups([{start:1, count: 2}], [])).to.eql([{start:1, count: 2}]);
    });
});
