import * as fc from "./filter-conditions"

describe(fc.NoneCondition.name, () => {
    it("should work", () => {
        const subject = new fc.NoneCondition();
        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.None);
        expect(subject.eval("abc")).toBeTruthy();
    });
});

// Texts
describe(fc.EmptyCondition.name, () => {
    it("should work", () => {
        const subject = new fc.EmptyCondition();
        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.IsEmpty);
        expect(subject.eval(undefined)).toBeTruthy();
        expect(subject.eval(null)).toBeTruthy();
        expect(subject.eval("")).toBeTruthy();
        expect(subject.eval("abc")).toBeFalsy();
    });
});

// Dates
describe(fc.DateIsCondition.name, () => {
    it("should work", () => {
        const subject = new fc.DateIsCondition();
        subject.input1 = new Date('2019-6-19');

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.DateIs);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(new Date('2019-6-19'))).toBeTruthy();
        expect(subject.eval(new Date('2019-6-18'))).toBeFalsy();
    });
});

// Numbers
describe(fc.GreaterCondition.name, () => {
    it("should work", () => {
        const subject = new fc.GreaterCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.Greater);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeTruthy();
        expect(subject.eval(1)).toBeFalsy();
        expect(subject.eval(0.5)).toBeFalsy();
    });
});

describe(fc.IsBetweenCondition.name, () => {
    it("should work", () => {
        const subject = new fc.IsBetweenCondition();
        subject.input1 = 0;
        subject.input2 = 2

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.IsBetween);
        expect(subject.requireInput1).toBeTruthy();
        expect(subject.requireInput2).toBeTruthy();

        expect(subject.eval(1)).toBeTruthy();
        expect(subject.eval(-1)).toBeFalsy();
        expect(subject.eval(2.5)).toBeFalsy();
    });
});