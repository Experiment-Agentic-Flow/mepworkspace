import { expect } from "chai";
import { PickerCache } from "./PickerCache";
import { Vector2 } from "three";
import { TestableModel } from "../Model.spec";
describe("PickerCache", () => {
    let cache;
    beforeEach(() => {
        cache = new PickerCache();
    });
    it("Checksum calculated correctly", () => {
        expect(cache._toChecksum(new Vector2(), [])).not.equal(cache._toChecksum(new Vector2(), undefined));
    });
    it("No cached result", async () => {
        expect(await cache._get(new Vector2(666, 666), undefined, 0)).null;
        expect(cache._get(new Vector2(666, 666), undefined, 0)).null;
    });
    it("Processing result can be cached", async () => {
        cache._reportProcessingStart(new Vector2(666, 666), undefined, 0);
        const intersection = {};
        cache._reportProcessingEndAndStore(new Vector2(666, 666), undefined, 0, intersection);
        expect(await cache._get(new Vector2(666, 666), undefined, 0)).to.equal(intersection);
    });
    it("Empty result can be cached", async () => {
        cache._reportProcessingStart(new Vector2(666, 666), undefined, 0);
        cache._reportProcessingEndAndStore(new Vector2(666, 666), undefined, 0, undefined);
        expect(await cache._get(new Vector2(666, 666), undefined, 0)).undefined;
    });
    it("Multiple results can be cached", async () => {
        cache._reportProcessingStart(new Vector2(666, 666), undefined, 0);
        const intersection = { id: 1 };
        cache._reportProcessingEndAndStore(new Vector2(666, 666), undefined, 0, intersection);
        cache._reportProcessingStart(new Vector2(777, 777), undefined, 0);
        const intersection2 = { id: 2 };
        cache._reportProcessingEndAndStore(new Vector2(777, 777), undefined, 0, intersection2);
        expect(await cache._get(new Vector2(666, 666), undefined, 0)).to.equal(intersection);
        expect(await cache._get(new Vector2(777, 777), undefined, 0)).to.equal(intersection2);
    });
    it("Same result is not calculated multiple times", async () => {
        cache._reportProcessingStart(new Vector2(666, 666), undefined, 0);
        const intersection = {};
        let getReturned = false;
        cache._get(new Vector2(666, 666), undefined, 0).then(r => {
            expect(r).to.equal(intersection);
            getReturned = true;
        });
        cache._reportProcessingEndAndStore(new Vector2(666, 666), undefined, 0, intersection);
        expect(await cache._get(new Vector2(666, 666), undefined, 0)).to.equal(intersection);
        expect(getReturned).true;
    });
    it("Pick is not processed multiple times, if awaited properly", (done) => {
        const intersection = {};
        cache.execCached(new Vector2(0, 0), undefined, 0, async () => intersection).then(r => {
            expect(r).equal(intersection);
        });
        cache.execCached(new Vector2(0, 0), undefined, 0, async () => { throw new Error(); }).then(r => {
            expect(r).equal(intersection);
            done();
        });
    });
    it("Same model result can be cached", async () => {
        const model = new TestableModel("m1");
        cache._reportProcessingStart(new Vector2(666, 666), [model], 0);
        const intersection = {};
        cache._reportProcessingEndAndStore(new Vector2(666, 666), [model], 0, intersection);
        expect(await cache._get(new Vector2(666, 666), [model], 0)).to.equal(intersection);
    });
    it("Different model results are distinguished", async () => {
        const model = new TestableModel("m1");
        const model2 = new TestableModel("m2");
        cache._reportProcessingStart(new Vector2(666, 666), [model], 0);
        const intersection = {};
        cache._reportProcessingEndAndStore(new Vector2(666, 666), [model], 0, intersection);
        expect(await cache._get(new Vector2(666, 666), [model, model2], 0)).null;
    });
    it("Cache can be cleared", async () => {
        cache._reportProcessingStart(new Vector2(666, 666), undefined, 0);
        const intersection = {};
        cache._reportProcessingEndAndStore(new Vector2(666, 666), undefined, 0, intersection);
        cache.clear();
        expect(await cache._get(new Vector2(666, 666), undefined, 0)).null;
    });
    it("Cache can be cleared when processing", async () => {
        cache._reportProcessingStart(new Vector2(666, 666), undefined, 0);
        cache.clear();
        const intersection = {};
        cache._reportProcessingEndAndStore(new Vector2(666, 666), undefined, 0, intersection);
        expect(await cache._get(new Vector2(666, 666), undefined, 0)).equal(intersection);
    });
    it("Multiple gets", async () => {
        cache._reportProcessingStart(new Vector2(666, 666), undefined, 0);
        cache._reportProcessingStart(new Vector2(777, 777), undefined, 0);
        cache._reportProcessingStart(new Vector2(888, 888), undefined, 0);
        const intersection = {};
        const intersection2 = {};
        const intersection3 = {};
        let getReturned = false;
        cache._get(new Vector2(666, 666), undefined, 0).then(r => {
            expect(r).to.equal(intersection);
            getReturned = true;
        });
        let getReturned2 = false;
        cache._get(new Vector2(666, 666), undefined, 0).then(r => {
            expect(r).to.equal(intersection);
            getReturned2 = true;
        });
        let getReturned3 = false;
        cache._get(new Vector2(777, 777), undefined, 0).then(r => {
            expect(r).to.equal(intersection2);
            getReturned3 = true;
        });
        cache._reportProcessingEndAndStore(new Vector2(666, 666), undefined, 0, intersection);
        cache._reportProcessingEndAndStore(new Vector2(777, 777), undefined, 0, intersection2);
        cache._reportProcessingEndAndStore(new Vector2(888, 888), undefined, 0, intersection3);
        expect(await cache._get(new Vector2(666, 666), undefined, 0)).to.equal(intersection);
        expect(await cache._get(new Vector2(777, 777), undefined, 0)).to.equal(intersection2);
        expect(await cache._get(new Vector2(888, 888), undefined, 0)).to.equal(intersection3);
        expect(getReturned).true;
        expect(getReturned2).true;
        expect(getReturned3).true;
    });
    it("Higher pick complexity result is returned for lower complexity requests", (done) => {
        const intersection = {};
        let count = 0;
        cache.execCached(new Vector2(0, 0), undefined, 0 /* NAVIGATION */, async () => { done("error"); throw new Error(); }).then(r => {
            expect(r).equal(intersection);
            count++;
            expect(count).equal(3);
            done();
        });
        cache.execCached(new Vector2(0, 0), undefined, 1 /* NORMAL */, async () => { done("error"); throw new Error(); }).then(r => {
            expect(r).equal(intersection);
            count++;
        });
        cache.execCached(new Vector2(0, 0), undefined, 2 /* SNAPPED */, async () => intersection).then(r => {
            expect(r).equal(intersection);
            count++;
        });
    });
});
//# sourceMappingURL=PickerCache.spec.js.map