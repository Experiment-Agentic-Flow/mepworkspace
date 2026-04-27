import { FieldUtils } from "./field-utils";

describe('FieldUtils', () => {
  describe('getFieldValue', () => {
    it('get/set field value', () => {
      const beforeSetValue = "test";
      const item = {id : "1", name: beforeSetValue};
      const afterSetValue = "set new test value";

      const getResult1 = FieldUtils.getFieldValue(item, "name");
      expect(getResult1).toBe(beforeSetValue);

      FieldUtils.setFieldValue(item, "name", afterSetValue);

      const getResult2 = FieldUtils.getFieldValue(item, "name");
      expect(getResult2).toBe(afterSetValue);
    });
  });

  describe('toLocaleLowerCase', () => {
    it('should toLocaleLowerCase', () => {
      let result = FieldUtils.toLocaleLowerCase("Name");
      expect(result).toBe("name");
      result = FieldUtils.toLocaleLowerCase("");
      expect(result).toBe("");
      FieldUtils.comparisonLocale = "en-CA";
      result = FieldUtils.toLocaleLowerCase("Name");
      expect(result).toBe("name");
      FieldUtils.comparisonLocale = "de-DE";
      result = FieldUtils.toLocaleLowerCase("Ü");
      expect(result).toBe("ü");
    });
  });

  describe('toLocaleUpperCase', () => {
    it('should toLocaleUpperCase', () => {
      let result = FieldUtils.toLocaleUpperCase("Name");
      expect(result).toBe("NAME");
      result = FieldUtils.toLocaleUpperCase("");
      expect(result).toBe("");
      FieldUtils.comparisonLocale = "en-CA";
      result = FieldUtils.toLocaleUpperCase("Name");
      expect(result).toBe("NAME");
      FieldUtils.comparisonLocale = "de-DE";
      result = FieldUtils.toLocaleUpperCase("ü");
      expect(result).toBe("Ü");
    });
  });

  describe('toLocaleNumberString', () => {
    it('should toLocaleNumberString', () => {
      let result = FieldUtils.toLocaleNumberString(undefined);
      expect(result).toBe("0");
      result = FieldUtils.toLocaleNumberString(0);
      expect(result).toBe("0");
      FieldUtils.comparisonLocale = "en-CA";
      result = FieldUtils.toLocaleNumberString(1.5);
      expect(result).toBe("1.5");
      FieldUtils.comparisonLocale = "de-DE";
      result = FieldUtils.toLocaleNumberString(1.5);
      expect(result).toBe("1,5");
    });
  });
});
