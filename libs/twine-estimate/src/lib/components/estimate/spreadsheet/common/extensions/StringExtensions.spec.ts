import "./StringExtensions";
/*
describe("String.isNumber tests", () => {
    it("123.45", () => {
        expect("123.45".isNumber()).toBe(true);
    });

    it("-123.45", () => {
        expect("-123.45".isNumber()).toBe(true);
    });

    it("123", () => {
        expect("123".isNumber()).toBe(true);
    });

    it("0", () => {
        expect("0".isNumber()).toBe(true);
    });

    it("0.0", () => {
        // isNumber() uses simple logic and parses subect as float 0, hence "0" != "0.0", not 0=0.0.
        expect("0.0".isNumber()).toBe(false);
    });
    it("0.", () => {
        // Ditto
        expect("0.".isNumber()).toBe(false);
    });

    it("a", () => {
        expect("a".isNumber()).toBe(false);
    });

    it("(empty)", () => {
        expect("".isNumber()).toBe(false);
    });
});
*/

describe("String.isInt tests", () => {
    it("123", () => {
        expect("123".isInt()).toBe(true);
    });

    it("0", () => {
        expect("0".isInt()).toBe(true);
    });

    it("1.2", () => {
        expect("0.0".isInt()).toBe(false);
    });

    it("a", () => {
        expect("a".isInt()).toBe(false);
    });

    it("(empty)", () => {
        expect("".isInt()).toBe(false);
    });
});

describe("String.isAlphaNumeric tests", () => {
    it("name1", () => {
        expect("name1".isAlphaNumeric()).toBe(true);
    });

    it("1a]", () => {
        expect("1a]".isAlphaNumeric()).toBe(false);
    });
});

describe("String.isAlphaNumericSpecials tests", () => {
    const str = "\"aZ09'. _+-!@#$%&*^\"";
    it(str, () => {
        expect(str.isAlphaNumericSpecials()).toBe(true);
    });
});

describe("String.isAlphaNumericSpecials1 tests", () => {
    const str = "\"aZ09'. _+-!@#$%&*;:,'?=~()[]\"";
    it(str, () => {
        expect(str.isAlphaNumericSpecials1()).toBe(true);
    });
});

describe("String.isAlphaNumericWithSpace tests", () => {
    const strValue = "string 001";
    it(strValue, () => {
        expect(strValue.isAlphaNumericWithSpace()).toBe(true);
    });
});

describe("String.isEmail tests", () => {
    it("user@example.com", () => {
        expect("user@example.com".isEmail()).toBe(true);
    });
    it("user@div.example.com", () => {
        expect("user@div.example.com".isEmail()).toBe(true);
    });
    
    it("a", () => {
        expect("a".isEmail()).toBe(false);
    });
    it("a@", () => {
        expect("a@".isEmail()).toBe(false);
    });
    it("@", () => {
        expect("@".isEmail()).toBe(false);
    });
    it("@a", () => {
        expect("@a".isEmail()).toBe(false);
    });
    it("a@b", () => {
        expect("a@b".isEmail()).toBe(false);
    });
    it("a@b.c", () => {
        expect("a@b.c".isEmail()).toBe(false);
    });
});

describe("String.compareAlphaNumeric tests", () => {
    it("codeAndName w/ tab", () => {
        // Here, 'abc' > 'ABC'
        expect("abc\t123".compareAlphaNumeric("ABC\t123")).toBe(1);
    });

    it('num', () => {
        expect("123".compareAlphaNumeric("123")).toBe(0);
        expect("12".compareAlphaNumeric("123")).toBe(-1);
        expect("123".compareAlphaNumeric("12")).toBe(1);
    });
});