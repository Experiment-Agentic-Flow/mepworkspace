import './string-extensions';

describe('String', () => {
  describe('isInt', () => {
    it('should return true when the string is an integer', () => {
      expect('123'.isInt()).toBe(true);
    });

    it('should return true when the string is zero', () => {
      expect('0'.isInt()).toBe(true);
    });

    it('should return false when the string contains a decimal', () => {
      expect('0.0'.isInt()).toBe(false);
    });

    it('should return false when the string contains non-numeric characters', () => {
      expect('a'.isInt()).toBe(false);
    });

    it('should return false when the string is empty', () => {
      expect(''.isInt()).toBe(false);
    });
  });

  describe('isAlphaNumeric', () => {
    it('should return true when the string contains only alphanumeric characters', () => {
      expect('name1'.isAlphaNumeric()).toBe(true);
    });

    it('should return false when the string contains invalid characters', () => {
      expect('1a]'.isAlphaNumeric()).toBe(false);
    });
  });

  describe('isAlphaNumericSpecials', () => {
    const str = '"aZ09\'. _+-!@#$%&*^"';
    it('should return true when the string contains allowed special characters', () => {
      expect(str.isAlphaNumericSpecials()).toBe(true);
    });
  });

  describe('isAlphaNumericSpecials1', () => {
    const str = '"aZ09\'. _+-!@#$%&*;:,\'?=~()[]"';
    it('should return true when the string contains the extended allowed characters', () => {
      expect(str.isAlphaNumericSpecials1()).toBe(true);
    });
  });

  describe('isAlphaNumericWithSpace', () => {
    const strValue = 'string 001';
    it('should return true when the string contains letters, numbers, and spaces', () => {
      expect(strValue.isAlphaNumericWithSpace()).toBe(true);
    });
  });

  describe('isEmail', () => {
    it('should return true when the string is a valid email address', () => {
      expect('user@example.com'.isEmail()).toBe(true);
    });

    it('should return true when the string is a valid subdomain email address', () => {
      expect('user@div.example.com'.isEmail()).toBe(true);
    });

    it('should return false when the string is missing email separators', () => {
      expect('a'.isEmail()).toBe(false);
    });

    it('should return false when the string is missing a domain', () => {
      expect('a@'.isEmail()).toBe(false);
    });

    it('should return false when the string is only the separator', () => {
      expect('@'.isEmail()).toBe(false);
    });

    it('should return false when the string is missing a local part', () => {
      expect('@a'.isEmail()).toBe(false);
    });

    it('should return false when the string is missing a valid top-level domain', () => {
      expect('a@b'.isEmail()).toBe(false);
    });

    it('should return false when the string has an invalid top-level domain length', () => {
      expect('a@b.c'.isEmail()).toBe(false);
    });
  });

  describe('undefinedOrEmpty', () => {
    it('should return true when the string is empty or undefined', () => {
      const emptyString = '';
      expect(String.undefinedOrEmpty(emptyString)).toBe(true);

      // undefined
      expect(String.undefinedOrEmpty(undefined)).toBe(true);
    });
  });

  describe('isGuid', () => {
    it('should return true when the string is a valid GUID', () => {
      const sampleGuid = 'b12b7cee-df6a-49d7-8708-c31f18fb4b9e';
      expect(sampleGuid.isGuid()).toBe(true);
    });
  });

  describe('startsWithNumber', () => {
    it('should return false when the string starts with a non-number', () => {
      const stringWhichStartsWithLetter = 'A123';
      expect(stringWhichStartsWithLetter.startsWithNumber()).toBe(false);
    });
  });

  describe('isAlphaNumericSpecialsUnits', () => {
    it('should return false when the string contains unsupported unit characters', () => {
      const str = '"aZ09+$%&()[]"';
      expect(str.isAlphaNumericSpecialsUnits()).toBe(false);
    });
  });

  describe('isAlphaNumericSpecials2', () => {
    it('should return false when the string contains unsupported role-name characters', () => {
      const str = '"aZ09+$%&()[]"';
      expect(str.isAlphaNumericSpecials2()).toBe(false);
    });
  });

  describe('isAlphaNumericSpecials3', () => {
    it('should return false when the string contains unsupported cost-library characters', () => {
      const str = '"aZ09+$%&()[]"';
      expect(str.isAlphaNumericSpecials3()).toBe(false);
    });
  });

  describe('isAlphaNumericWithSpace1', () => {
    it('should return true when the string contains supported punctuation', () => {
      const str = '{ <(hello)> }';
      expect(str.isAlphaNumericWithSpace1()).toBe(true);
    });
  });

  describe('isControlCharacterFree', () => {
    it('should return true when the string contains no control characters', () => {
      const str = 'something';
      expect(str.isControlCharacterFree()).toBe(true);
    });
  });

  describe('format', () => {
    it('should replace positional placeholders and normalize undefined or null arguments', () => {
      let str = ['a', 'b', 'c'];
      expect('b'.format(...str)).toBe('b');

      str = ['a', undefined, 'c'];
      expect('b'.format(...str)).toBe('b');

      str = ['a', null, 'c'];
      expect('b'.format(...str)).toBe('b');
    });
  });

  describe('compareAlphaNumeric', () => {
    it('should compare numeric strings and return ordering by value length', () => {
      const str = '50';
      expect(str.compareAlphaNumeric('50')).toBe(0);

      expect(str.compareAlphaNumeric('800')).toBe(-1);

      expect(str.compareAlphaNumeric('50A')).toBe(-1);
    });

    it('should compare tab-separated values when both strings contain tabs', () => {
      let str = 'A\t1';
      expect(str.compareAlphaNumeric('\t')).toBe(1);

      str = 'A\t11\t1';
      expect(str.compareAlphaNumeric('\t')).toBe(1);
    });
  });

  describe('isAlphaNumericEmpty', () => {
    it('should return true when the string is alphanumeric or empty', () => {
      const str = 'A123';
      expect(str.isAlphaNumericEmpty()).toBe(true);

      expect(''.isAlphaNumericEmpty()).toBe(true);
    });
  });

  describe('trimLeft', () => {
    it('should remove leading spaces from the string', () => {
      const str = '    A123';
      expect(str.trimLeft()).toBe('A123');
    });
  });

  describe('trimRight', () => {
    it('should remove trailing spaces from the string', () => {
      const str = 'A123   ';
      expect(str.trimRight()).toBe('A123');
    });
  });

  describe('trimExtraSpaces', () => {
    it('should collapse repeated spaces into a single space', () => {
      const str = 'A1    23';
      expect(str.trimExtraSpaces()).toBe('A1 23');
    });
  });

  describe('toTitleCase', () => {
    it('should title-case words and return an empty string for empty input', () => {
      const str = 'd c';
      expect(str.toTitleCase()).toBe('D CD');

      // else part
      expect(''.toTitleCase()).toBe('');
    });
  });

  describe('toIdentifier', () => {
    it('should convert strings to identifiers and prefix values that start with a number', () => {
      const str = '3 test 1';
      expect(str.toIdentifier()).toBe('_3_test_1');

      const str1 = 'test 1';
      expect(str1.toIdentifier()).toBe('test_1');

      // else part
      expect(''.toIdentifier()).toBe('');
    });
  });

  describe('replaceAll', () => {
    it('should replace all matching substrings when given string arguments', () => {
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
});
