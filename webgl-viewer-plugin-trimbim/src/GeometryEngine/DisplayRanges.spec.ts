import { Range, DisplayRanges, getRanges, getRangeMap } from "./DisplayRanges";
import { expect } from "chai";
import { DisplayGroup } from "@technology/webgl-viewer/dist/esnext/Rendering/DisplayGroup";

describe("DisplayRanges", () => {

    it("initializes correctly", () => {
        initializesCorrectly(1, true);
        initializesCorrectly(2, true);
        initializesCorrectly(3, true);
        initializesCorrectly(10, true);
        initializesCorrectly(1e12, true);
    });

    it("initializes correctly for number values", () => {
        initializesCorrectly(100, 123);
    });

    it("sets state correctly for n=1", () => {
        const mgr = new DisplayRanges(1, true);
        mgr.set(0, true);
        expect(mgr.all(true));
        expect(mgr.collect()).to.have.length(1);
        mgr.set(0, false);
        expect(mgr.all(false));
        expect(mgr.collect()).to.have.length(1);
        expectRangesAreCompact(mgr.collect(), 1);
    });

    it("sets state correctly for n=2", () => {
        const mgr = new DisplayRanges(2, true);
        mgr.set(0, true);
        expect(mgr.all(true));
        expect(mgr.collect()).to.have.length(1);
        mgr.set(0, false);
        const collect = mgr.collect();
        expect(collect).to.have.length(2);
        expectRange(collect[0], 0, 1, false);
        expectRange(collect[1], 1, 1, true);
        expectRangesAreCompact(collect, 2);
    });

    it("sets state correctly", () => {
        const mgr = new DisplayRanges(7, true);

        // Toggle every second element:
        mgr.set(1, false);
        mgr.set(3, false);
        mgr.set(5, false);
        expect(mgr.collect()).to.have.length(7);

        // Toggle the remaining elements:
        mgr.set(0, false);
        mgr.set(2, false);
        mgr.set(4, false);
        mgr.set(6, false);
        expect(mgr.collect()).to.have.length(1);
        expect(mgr.all(false));

        // Toggle first and last:
        mgr.set(0, true);
        mgr.set(6, true);
        expect(mgr.collect()).to.have.length(3);

        // Various toggles:
        mgr.set(2, true);
        expect(mgr.collect()).to.have.length(5);
        mgr.set(1, true);
        expect(mgr.collect()).to.have.length(3);
        mgr.set(6, false);
        expect(mgr.collect()).to.have.length(2);

        expectRangesAreCompact(mgr.collect(), 7);
    });

    it("sets state correctly and sparsely", () => {
        const mgr = new DisplayRanges(1e50, true);

        expect(mgr.collect()).to.have.length(1);
        mgr.set(0, false);
        mgr.set(123, false);
        mgr.set(123e37, false);
        expect(mgr.collect()).to.have.length(6);
        mgr.set(1e9, false);
        mgr.set(1e9+2, false);
        expect(mgr.collect()).to.have.length(10);
        mgr.set(1e9+1, false);
        expect(mgr.collect()).to.have.length(8);

        expectRangesAreCompact(mgr.collect(), 1e50);
    });

    it("sets state correctly for numerical values", () => {
        const mgr = new DisplayRanges(5, 123);
        mgr.set(0, 123);
        expect(mgr.all(123));
        expect(mgr.collect()).to.have.length(1);
        mgr.set(0, 456);
        expect(mgr.collect()).to.have.length(2);
        mgr.set(2, 456);
        expect(mgr.collect()).to.have.length(4);
        mgr.set(1, 456);
        expect(mgr.collect()).to.have.length(2);
        mgr.set(2, 789);
        expect(mgr.collect()).to.have.length(3);

        expectRangesAreCompact(mgr.collect(), 5);
    });

    it("sets state correctly for strings", () => {
        const mgr = new DisplayRanges(5, "hi");
        mgr.set(0, "hi");
        expect(mgr.all("hi"));
        expect(mgr.collect()).to.have.length(1);
        mgr.set(0, "ho");
        expect(mgr.collect()).to.have.length(2);
        mgr.set(2, "ho");
        expect(mgr.collect()).to.have.length(4);
        mgr.set(1, "ho");
        expect(mgr.collect()).to.have.length(2);
        mgr.set(2, "ahoy");
        expect(mgr.collect()).to.have.length(3);

        expectRangesAreCompact(mgr.collect(), 5);
    });

    it("behaves identically to naive implementation", () => {

        const mgr = new DisplayRanges(20, true);
        const arr = new Array(20).fill(true);

        const set = (i: number, value: boolean): void => {
            mgr.set(i, value);
            arr[i] = value;
        }

        const naive = (arr: boolean[]): Array<Range<boolean>> => {
            const res = [];
            let curr;
            for (let i=0; i<arr.length; ++i) {
                if (!curr || curr.value !== arr[i]) {
                    if (curr) res.push(curr);
                    curr = { start: i, count: 1, value: arr[i] };
                } else ++curr.count;
            }
            if (curr) res.push(curr);
            return res;
        };

        const compare = (): void => {
            expect(
                mgr.collect().map(r => ({start: r.start, count: r.count, value: r.value}))
            ).to.deep.equal(
                naive(arr)
            );
        }

        compare();
        set(3, true);
        compare();
        set(3, false);
        compare();
        set(7, true);   set(8, true);   set(10, true);
        compare();
        set(9, true);
        compare();
        set(8, false);  set(10, false); set(9, false);
        compare();
        set(0, true);
        set(19, true);
        compare();
        set(1, true);   set(2, true);
        set(18, true);  set(17, true);
        compare();
        set(3, true);   set(16, true);
        set(1, false);  set(0, false);
        set(18, false); set(19, false);
        compare();

        // Precomputed random values in Z_20 and {false, true}, respectively:
        const indices = [15, 12, 1, 8, 16, 3, 16, 6, 7, 13, 14, 19, 3, 17, 12, 4, 13, 2, 4, 2, 1, 12, 7, 18, 1, 7, 7, 0, 16, 13, 16, 13, 1, 5, 16, 6, 1, 5, 14, 14, 15, 11, 0, 1, 0, 11, 2, 12, 7, 2, 13, 3, 19, 18, 17, 19, 1, 13, 18, 17, 16, 9, 4, 3, 18, 6, 16, 8, 16, 12, 18, 18, 19, 2, 10, 9, 2, 8, 2, 3, 7, 6, 9, 8, 8, 5, 19, 3, 18, 7, 6, 15, 8, 0, 19, 16, 6, 7, 13, 10, 16, 19, 9, 11, 8, 4, 1, 9, 18, 9, 5, 16, 8, 13, 7, 0, 13, 4, 4, 18, 4, 9, 0, 12, 11, 14, 11, 8, 1, 12, 3, 8, 16, 10, 11, 15, 16, 11, 13, 6, 6, 10, 7, 6, 1, 10, 16, 9, 19, 2, 18, 18, 8, 8, 7, 6, 13, 4, 19, 9, 19, 7, 5, 5, 5, 11, 7, 11, 4, 12, 9, 18, 19, 2, 16, 6, 6, 16, 12, 11, 15, 6, 15, 2, 11, 0, 2, 12, 9, 16, 12, 12, 7, 11, 13, 2, 19, 14, 5, 9, 14, 19, 19, 18, 14, 5, 19, 10, 14, 0, 19, 2, 0, 13, 9, 19, 7, 17, 16, 15, 0, 7, 6, 15, 2, 14, 19, 11, 19, 13, 13, 17, 19, 16, 13, 17, 1, 7, 14, 12, 0, 19, 10, 15, 13, 13, 15, 6, 0, 4, 12, 0, 4, 16, 2, 8];
        const value = [false, true, false, true, true, true, true, true, false, false, true, false, true, false, true, false, true, false, true, true, false, true, false, false, false, false, false, false, true, true, false, false, false, false, false, false, false, false, true, false, false, true, false, true, false, true, false, true, true, false, true, false, true, false, true, false, true, true, false, false, true, false, false, true, false, true, false, false, true, true, true, false, false, false, true, true, false, false, true, false, false, true, true, false, false, true, true, false, false, true, false, false, false, false, false, true, true, false, true, true, false, false, true, true, true, true, false, false, false, false, true, false, true, true, false, false, true, true, true, true, false, false, true, true, true, true, false, true, false, true, false, true, true, false, false, true, false, false, true, false, false, false, false, false, false, false, false, false, false, false, false, true, false, false, false, true, false, true, true, false, false, false, false, false, false, true, false, true, true, true, false, false, false, true, false, true, false, true, true, true, true, false, true, true, false, false, false, true, true, false, false, false, true, true, false, true, true, true, false, false, true, false, true, true, true, false, true, false, false, false, false, false, false, true, true, true, true, true, false, false, false, true, false, false, true, true, true, true, false, false, false, false, true, true, true, true, true, true, true, false, true, true, true, true, true, false, true, true, true, true, true, false, true, false, false, true];

        for (let i=0; i<indices.length; ++i) set(indices[i], value[i]);
        compare();
    });

    it("getRanges() maps boolean values correctly", () => {
        const mgr = new DisplayRanges(7, true);
        const offsets = [0, 5, 7, 7, 10, 11, 12345];

        mgr.set(2, false);
        mgr.set(3, false);
        mgr.set(6, false);
        {
            const res = getRanges(mgr, offsets);
            expect(res).to.have.length(4);
            expectRangesAreCompact(res, Infinity);
        }
        {
            const res = getRanges(mgr, offsets, value => value);
            expect(res).to.have.length(2);
        }
    });

    it("getRanges() maps numerical values correctly", () => {
        const mgr = new DisplayRanges(7, 0);
        const offsets = [0, 10, 10, 10, 50, 123, 1.23e9];

        mgr.set(2, 1);
        mgr.set(3, 1);
        mgr.set(6, 2);
        {
            const res = getRanges(mgr, offsets);
            expect(res).to.have.length(4);
            expectRangesAreCompact(res, Infinity);
        }
        {
            const res = getRanges(mgr, offsets, value => value !== 0);
            expect(res).to.have.length(2);
        }

    });

    it("getRangeMap() maps values correctly", () => {
        const mgr = new DisplayRanges(7, 123);
        const offsets = [0, 5, 7, 7, 10, 11, 12345];

        mgr.set(2, 456);
        mgr.set(3, 456);
        mgr.set(6, 789);
        {
            const res = getRangeMap(mgr, offsets);
            expect(res.get(123)).to.deep.equal([{start: 0, count: 7}, {start: 10, count: 12335}]);
            expect(res.get(456)).to.deep.equal([{start: 7, count: 3}]);
            expect(res.get(789)).to.deep.equal([{start: 12345, count: Infinity}]);
        }
        {
            const res = getRangeMap(mgr, offsets, value => value === 456);
            expect(res).to.deep.equal(new Map([[456, [{start: 7, count: 3}]]]));
        }
    });


    // Helpers:

    function initializesCorrectly<T>(n: number, startValue:T): void {
        const mgr = new DisplayRanges(n, startValue);
        expect(mgr.all(startValue));
        const collection = mgr.collect();
        expect(collection).to.have.length(1);
        expectRange(collection[0], 0, n, startValue);
    }

    function expectRange<T>(range: Range<T>, start: number, count?: number, value?: T): void {
        expect(range).to.have.property('start', start);
        if (count !== undefined) expect(range).to.have.property('count', count);
        if (value !== undefined) expect(range).to.have.property('value', value);
    }

    function expectRangesAreCompact(ranges: DisplayGroup[], n: number): void {
        let i=0;
        for (const r of ranges) {
            expect(r.count).to.be.greaterThan(0);
            expect(r.start).to.equal(i);
            i += r.count;
        }
        expect(n).to.equal(i);
    }

});
