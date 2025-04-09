import './string-extensions';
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

describe('String.isInt tests', () => {
  it('123', () => {
    expect('123'.isInt()).toBe(true);
  });

  it('0', () => {
    expect('0'.isInt()).toBe(true);
  });

  it('1.2', () => {
    expect('0.0'.isInt()).toBe(false);
  });

  it('a', () => {
    expect('a'.isInt()).toBe(false);
  });

  it('(empty)', () => {
    expect(''.isInt()).toBe(false);
  });
});

describe('String.isAlphaNumeric tests', () => {
  it('name1', () => {
    expect('name1'.isAlphaNumeric()).toBe(true);
  });

  it('1a]', () => {
    expect('1a]'.isAlphaNumeric()).toBe(false);
  });
});

describe('String.isAlphaNumericSpecials tests', () => {
  const str = '"aZ09\'. _+-!@#$%&*^"';
  it(str, () => {
    expect(str.isAlphaNumericSpecials()).toBe(true);
  });
});

describe('String.isAlphaNumericSpecials1 tests', () => {
  const str = '"aZ09\'. _+-!@#$%&*;:,\'?=~()[]"';
  it(str, () => {
    expect(str.isAlphaNumericSpecials1()).toBe(true);
  });
});

describe('String.isAlphaNumericWithSpace tests', () => {
  const strValue = 'string 001';
  it(strValue, () => {
    expect(strValue.isAlphaNumericWithSpace()).toBe(true);
  });
});
describe('String.isEmail tests', () => {
  it('user@example.com', () => {
    expect('user@example.com'.isEmail()).toBe(true);
  });
  it('user@div.example.com', () => {
    expect('user@div.example.com'.isEmail()).toBe(true);
  });

  it('a', () => {
    expect('a'.isEmail()).toBe(false);
  });
  it('a@', () => {
    expect('a@'.isEmail()).toBe(false);
  });
  it('@', () => {
    expect('@'.isEmail()).toBe(false);
  });
  it('@a', () => {
    expect('@a'.isEmail()).toBe(false);
  });
  it('a@b', () => {
    expect('a@b'.isEmail()).toBe(false);
  });
  it('a@b.c', () => {
    expect('a@b.c'.isEmail()).toBe(false);
  });
});

describe('StringExtensions', () => {
  it('undefinedOrEmpty', () => {
    const emptyString = '';
    expect(String.undefinedOrEmpty(emptyString)).toBe(true);

    // undefined
    expect(String.undefinedOrEmpty(undefined)).toBe(true);
  });

  it('isGuid', () => {
    const sampleGuid = 'b12b7cee-df6a-49d7-8708-c31f18fb4b9e';
    expect(sampleGuid.isGuid()).toBe(true);
  });

  it('startsWithNonNumber ', () => {
    const stringWhichStartsWithLetter = 'A123';
    expect(stringWhichStartsWithLetter.startsWithNumber()).toBe(false);
  });

  it('isAlphaNumericSpecialsUnits', () => {
    const str = '"aZ09+$%&()[]"';
    expect(str.isAlphaNumericSpecialsUnits()).toBe(false);
  });

  it('isAlphaNumericSpecials2', () => {
    const str = '"aZ09+$%&()[]"';
    expect(str.isAlphaNumericSpecials2()).toBe(false);
  });

  it('isAlphaNumericSpecials3', () => {
    const str = '"aZ09+$%&()[]"';
    expect(str.isAlphaNumericSpecials3()).toBe(false);
  });

  it('isAlphaNumericWithSpace1', () => {
    const str = '{ <(hello)> }';
    expect(str.isAlphaNumericWithSpace1()).toBe(true);
  });

  it('isControlCharacterFree', () => {
    const str = 'something';
    expect(str.isControlCharacterFree()).toBe(true);
  });

  it('do string format', () => {
    let str = ['a', 'b', 'c'];
    expect('b'.format(...str)).toBe('b');

    str = ['a', undefined, 'c'];
    expect('b'.format(...str)).toBe('b');

    str = ['a', null, 'c'];
    expect('b'.format(...str)).toBe('b');
  });

  it('compare Alpha Numeric characters', () => {
    const str = '50';
    expect(str.compareAlphaNumeric('50')).toBe(0);

    expect(str.compareAlphaNumeric('800')).toBe(-1);

    expect(str.compareAlphaNumeric('50A')).toBe(-1);
  });

  it('compare Alpha Numeric 1', () => {
    let str = 'A\t1';
    expect(str.compareAlphaNumeric('\t')).toBe(1);

    str = 'A\t11\t1';
    expect(str.compareAlphaNumeric('\t')).toBe(1);
  });

  it('check AlphaNumeric is Empty', () => {
    const str = 'A123';
    expect(str.isAlphaNumericEmpty()).toBe(true);

    expect(''.isAlphaNumericEmpty()).toBe(true);
  });

  it('trim string on Left', () => {
    const str = '    A123';
    expect(str.trimLeft()).toBe('A123');
  });

  it('trim string on Right', () => {
    const str = 'A123   ';
    expect(str.trimRight()).toBe('A123');
  });

  it('string trimExtraSpaces', () => {
    const str = 'A1    23';
    expect(str.trimExtraSpaces()).toBe('A1 23');
  });
    
  it('string to TitleCase', () => {
    const str = 'd c';
    expect(str.toTitleCase()).toBe('D CD');

    // else part
    expect(''.toTitleCase()).toBe('');
  });

  it('string to Identifier', () => {
    const str = '3 test 1';
    expect(str.toIdentifier()).toBe('_3_test_1');

    const str1 = 'test 1';
    expect(str1.toIdentifier()).toBe('test_1');

    // else part
    expect(''.toIdentifier()).toBe('');
  });

  it('string replaceAll', () => {
    const str0 = "quick";
    let result = str0.replaceAll("quick", "fast");
    expect(result).toBe("fast");    
    
    const str1 = "the quick fox chased the quicksilver very quickly";
    result = str1.replaceAll("quick", "fast");
    expect(result).toBe("the fast fox chased the fastsilver very fastly");

    const str2 = "quickquick!";
    result = str2.replaceAll("quick", "fast");
    expect(result).toBe("fastfast!");

    const str3 = "squick";
    result = str3.replaceAll("quick", "fast");
    expect(result).toBe("sfast");

    const str4 = "a quirky day";
    result = str4.replaceAll("quick", "fast");
    expect(result).toBe("a quirky day");
  });  
});
