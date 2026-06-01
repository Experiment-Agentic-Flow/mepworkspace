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
    const str = "\"aZ09'. _+-!@#$%&*^\"";

    it('should return true when the string contains allowed special characters', () => {
      expect(str.isAlphaNumericSpecials()).toBe(true);
    });

    it('should return false when the string contains disallowed special characters', () => {
      expect('hello[]world'.isAlphaNumericSpecials()).toBe(false);
    });
  });

  describe('isAlphaNumericSpecials1', () => {
    const str = "\"aZ09'. _+-!@#$%&*;:',?=~()[]\"";

    it('should return true when the string contains the extended allowed characters', () => {
      expect(str.isAlphaNumericSpecials1()).toBe(true);
    });

    it('should return false when the string contains disallowed characters', () => {
      expect('hello{world}'.isAlphaNumericSpecials1()).toBe(false);
    });
  });

  describe('isAlphaNumericWithSpace', () => {
    const strValue = 'string 001';

    it('should return true when the string contains letters, numbers, and spaces', () => {
      expect(strValue.isAlphaNumericWithSpace()).toBe(true);
    });

    it('should return false when the string contains special characters', () => {
      expect('hello!world'.isAlphaNumericWithSpace()).toBe(false);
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
    it('should return true when the string is empty', () => {
      expect(String.undefinedOrEmpty('')).toBe(true);
    });

    it('should return true when the value is undefined', () => {
      expect(String.undefinedOrEmpty(undefined)).toBe(true);
    });

    it('should return false when the string has content', () => {
      expect(String.undefinedOrEmpty('hello')).toBe(false);
    });
  });

  describe('isGuid', () => {
    it('should return true when the string is a valid GUID', () => {
      const sampleGuid = 'b12b7cee-df6a-49d7-8708-c31f18fb4b9e';
      expect(sampleGuid.isGuid()).toBe(true);
    });

    it('should return false when the string is not a valid GUID', () => {
      expect('not-a-guid'.isGuid()).toBe(false);
      expect('b12b7cee-df6a-49d7-8708'.isGuid()).toBe(false);
    });
  });

  describe('startsWithNumber', () => {
    it('should return false when the string starts with a non-number', () => {
      const stringWhichStartsWithLetter = 'A123';
      expect(stringWhichStartsWithLetter.startsWithNumber()).toBe(false);
    });

    it('should return true when the string starts with a number', () => {
      expect('1test'.startsWithNumber()).toBe(true);
    });

    it('should return false when the string is empty', () => {
      expect(''.startsWithNumber()).toBe(false);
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

    it('should return false when the string contains a control character', () => {
      expect('hello\x01world'.isControlCharacterFree()).toBe(false);
      expect('tab\x7Fchar'.isControlCharacterFree()).toBe(false);
    });
  });

  describe('format', () => {
    it('should replace positional placeholders with provided arguments', () => {
      expect('{0} {1}'.format('hello', 'world')).toBe('hello world');
      expect('{0}-{1}-{2}'.format('a', 'b', 'c')).toBe('a-b-c');
    });

    it('should replace undefined arguments with the literal string "undefined"', () => {
      expect('{0}'.format(undefined)).toBe('undefined');
    });

    it('should replace null arguments with the literal string "null"', () => {
      expect('{0}'.format(null)).toBe('null');
    });

    it('should return the original string when it contains no placeholders', () => {
      expect('no placeholders'.format('a', 'b')).toBe('no placeholders');
    });
  });

  describe('compareAlphaNumeric', () => {
    it('should return 0 when both numeric strings are equal', () => {
      expect('50'.compareAlphaNumeric('50')).toBe(0);
    });

    it('should return -1 when numeric string has fewer digits than the other', () => {
      expect('50'.compareAlphaNumeric('800')).toBe(-1);
    });

    it('should return 1 when numeric string has more digits than the other', () => {
      expect('800'.compareAlphaNumeric('50')).toBe(1);
    });

    it('should fall back to string comparison when one operand is not an integer', () => {
      expect('50'.compareAlphaNumeric('50A')).toBe(-1);
      expect('50A'.compareAlphaNumeric('50')).toBe(1);
      expect('50A'.compareAlphaNumeric('50A')).toBe(0);
    });

    it('should compare tab-separated values part by part when both strings contain tabs', () => {
      expect('A\t1'.compareAlphaNumeric('\t')).toBe(1);
      expect('A\t11\t1'.compareAlphaNumeric('\t\t')).toBe(1);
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
      const str0 = 'quick';
      let result = str0.replaceAll('quick', 'fast');
      expect(result).toBe('fast');

      const str1 = 'the quick fox chased the quicksilver very quickly';
      result = str1.replaceAll('quick', 'fast');
      expect(result).toBe('the fast fox chased the fastsilver very fastly');

      const str2 = 'quickquick!';
      result = str2.replaceAll('quick', 'fast');
      expect(result).toBe('fastfast!');

      const str3 = 'squick';
      result = str3.replaceAll('quick', 'fast');
      expect(result).toBe('sfast');

      const str4 = 'a quirky day';
      result = str4.replaceAll('quick', 'fast');
      expect(result).toBe('a quirky day');
    });
  });
});
