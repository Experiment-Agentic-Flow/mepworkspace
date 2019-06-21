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

describe(fc.NotEmptyCondition.name, () => {
    it("should work", () => {
        const subject = new fc.NotEmptyCondition();
        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.NotEmpty);
        expect(subject.eval(undefined)).toBeFalsy();
        expect(subject.eval(null)).toBeFalsy();
        expect(subject.eval("")).toBeFalsy();
        expect(subject.eval("abc")).toBeTruthy();
    });
});

describe(fc.ContainCondition.name, () => {
    it("should work", () => {
        const subject = new fc.ContainCondition();
        subject.input1 = "b";

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.Contain);
        expect(subject.eval(undefined)).toBeFalsy();
        expect(subject.eval(null)).toBeFalsy();
        expect(subject.eval("")).toBeFalsy();
        expect(subject.eval("abc")).toBeTruthy();
    });
});

describe(fc.NotContainCondition.name, () => {
    it("should work", () => {
        const subject = new fc.NotContainCondition();
        subject.input1 = "b";

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.NotContain);
        expect(subject.eval(undefined)).toBeTruthy();
        expect(subject.eval(null)).toBeTruthy();
        expect(subject.eval("")).toBeTruthy();
        expect(subject.eval("def")).toBeFalsy();
        expect(subject.eval("abc")).toBeTruthy();
    });
});

describe(fc.StartWithCondition.name, () => {
    it("should work", () => {
        const subject = new fc.StartWithCondition();
        subject.input1 = "a";

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.StartWith);
        expect(subject.eval(undefined)).toBeFalsy();
        expect(subject.eval(null)).toBeFalsy();
        expect(subject.eval("")).toBeFalsy();
        expect(subject.eval("def")).toBeFalsy();
        expect(subject.eval("abc")).toBeTruthy();
    });
});

describe(fc.EndWithCondition.name, () => {
    it("should work", () => {
        const subject = new fc.EndWithCondition();
        subject.input1 = "c";

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.EndWith);
        expect(subject.eval(undefined)).toBeFalsy();
        expect(subject.eval(null)).toBeFalsy();
        expect(subject.eval("")).toBeFalsy();
        expect(subject.eval("def")).toBeFalsy();
        expect(subject.eval("abc")).toBeTruthy();
    });
});

describe(fc.IsExactCondition.name, () => {
    it("should work", () => {
        const subject = new fc.IsExactCondition();
        subject.input1 = "bc";

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.IsExact);
        expect(subject.eval(undefined)).toBeFalsy();
        expect(subject.eval(null)).toBeFalsy();
        expect(subject.eval("")).toBeFalsy();
        expect(subject.eval("abc")).toBeFalsy();
        expect(subject.eval("bc")).toBeTruthy();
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

describe(fc.DateIsBeforeCondition.name, () => {
    it("should work", () => {
        const subject = new fc.DateIsBeforeCondition();
        subject.input1 = new Date('2019-6-19');

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.DateIsBefore);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(new Date('2019-6-18'))).toBeTruthy();
        expect(subject.eval(new Date('2019-6-20'))).toBeFalsy();
    });
});

describe(fc.DateIsAfterCondition.name, () => {
    it("should work", () => {
        const subject = new fc.DateIsAfterCondition();
        subject.input1 = new Date('2019-6-19');

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.DateIsAfter);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(new Date('2019-6-20'))).toBeTruthy();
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

describe(fc.GreaterEqualCondition.name, () => {
    it("should work", () => {
        const subject = new fc.GreaterEqualCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.GreaterEqual);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeTruthy();
        expect(subject.eval(1)).toBeTruthy();
        expect(subject.eval(0.5)).toBeFalsy();
    });
});

describe(fc.LessCondition.name, () => {
    it("should work", () => {
        const subject = new fc.LessCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.Less);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeFalsy();
        expect(subject.eval(1)).toBeFalsy();
        expect(subject.eval(0.5)).toBeTruthy();
    });
});

describe(fc.LessEqualCondition.name, () => {
    it("should work", () => {
        const subject = new fc.LessEqualCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.LessEqual);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeFalsy();
        expect(subject.eval(1)).toBeTruthy();
        expect(subject.eval(0.5)).toBeTruthy();
    });
});

describe(fc.EqualCondition.name, () => {
    it("should work", () => {
        const subject = new fc.EqualCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.Equal);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeFalsy();
        expect(subject.eval(1)).toBeTruthy();
        expect(subject.eval(0.5)).toBeFalsy();
    });
});

describe(fc.NotEqualCondition.name, () => {
    it("should work", () => {
        const subject = new fc.NotEqualCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.NotEqual);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeTruthy();
        expect(subject.eval(1)).toBeFalsy();
        expect(subject.eval(0.5)).toBeTruthy();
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

describe(fc.NotBetweenCondition.name, () => {
    it("should work", () => {
        const subject = new fc.NotBetweenCondition();
        subject.input1 = 0;
        subject.input2 = 2

        expect(subject).toBeDefined();
        expect(subject.type).toBe(fc.FilterConditionTypes.NotBetween);
        expect(subject.requireInput1).toBeTruthy();
        expect(subject.requireInput2).toBeTruthy();

        expect(subject.eval(1)).toBeFalsy();
        expect(subject.eval(-1)).toBeTruthy();
        expect(subject.eval(2.5)).toBeTruthy();
    });
});