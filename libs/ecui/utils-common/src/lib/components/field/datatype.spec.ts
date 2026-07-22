import { DataTypeUtils } from './datatype';
import { DataType, DataTypeMask } from '@hcworkspace/ecui/utils-common-model';

describe('DataTypeUtils', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('defaultValueFromDataType', () => {
    it('should return 0 when data type is Number', () => {
      expect(DataTypeUtils.defaultValueFromDataType(DataType.Number)).toBe(0);
    });

    it('should return empty string when data type is String', () => {
      expect(DataTypeUtils.defaultValueFromDataType(DataType.String)).toBe('');
    });

    it('should return false when data type is Boolean', () => {
      expect(DataTypeUtils.defaultValueFromDataType(DataType.Boolean)).toBe(false);
    });

    it('should return empty object when data type is Object', () => {
      const value = DataTypeUtils.defaultValueFromDataType(DataType.Object);
      expect(typeof value).toBe('object');
      expect(Array.isArray(value)).toBe(false);
      expect(Object.keys(value).length).toBe(0);
    });

    it('should return empty array when data type is Array', () => {
      const value = DataTypeUtils.defaultValueFromDataType(DataType.Array);
      expect(Array.isArray(value)).toBe(true);
      expect(value.length).toBe(0);
    });

    it('should return a Date instance when data type is Date', () => {
      const before = Date.now();
      const value = DataTypeUtils.defaultValueFromDataType(DataType.Date);
      const after = Date.now();
      expect(value).toBeInstanceOf(Date);
      expect(isNaN((value as Date).getTime())).toBe(false);
      expect((value as Date).getTime()).toBeGreaterThanOrEqual(before);
      expect((value as Date).getTime()).toBeLessThanOrEqual(after);
    });
  });

  describe('getDataTypesFromMask', () => {
    it('should return only Number when mask is Number', () => {
      const result = DataTypeUtils.getDataTypesFromMask(DataTypeMask.Number);
      expect(result).toEqual([DataType.Number]);
    });

    it('should return only String when mask is String', () => {
      const result = DataTypeUtils.getDataTypesFromMask(DataTypeMask.String);
      expect(result).toEqual([DataType.String]);
    });

    it('should return only Boolean when mask is Boolean', () => {
      const result = DataTypeUtils.getDataTypesFromMask(DataTypeMask.Boolean);
      expect(result).toEqual([DataType.Boolean]);
    });

    it('should return only Date when mask is Date', () => {
      const result = DataTypeUtils.getDataTypesFromMask(DataTypeMask.Date);
      expect(result).toEqual([DataType.Date]);
    });

    it('should return only Object when mask is Object', () => {
      const result = DataTypeUtils.getDataTypesFromMask(DataTypeMask.Object);
      expect(result).toEqual([DataType.Object]);
    });

    it('should return String and Number when mask combines both', () => {
      const result = DataTypeUtils.getDataTypesFromMask(DataTypeMask.String | DataTypeMask.Number);
      expect(result).toHaveLength(2);
      expect(result).toContain(DataType.String);
      expect(result).toContain(DataType.Number);
    });

    it('should return all types when mask combines all supported types', () => {
      const allMask =
        DataTypeMask.String | DataTypeMask.Number | DataTypeMask.Boolean | DataTypeMask.Date | DataTypeMask.Object;
      const result = DataTypeUtils.getDataTypesFromMask(allMask);
      expect(result).toHaveLength(5);
      expect(result).toContain(DataType.String);
      expect(result).toContain(DataType.Number);
      expect(result).toContain(DataType.Boolean);
      expect(result).toContain(DataType.Date);
      expect(result).toContain(DataType.Object);
    });

    it('should return empty array when mask is 0', () => {
      expect(DataTypeUtils.getDataTypesFromMask(0)).toEqual([]);
    });
  });

  describe('getMaskFromDataTypes', () => {
    it('should return Number mask when given Number type', () => {
      expect(DataTypeUtils.getMaskFromDataTypes([DataType.Number])).toBe(DataTypeMask.Number);
    });

    it('should return String mask when given String type', () => {
      expect(DataTypeUtils.getMaskFromDataTypes([DataType.String])).toBe(DataTypeMask.String);
    });

    it('should return Boolean mask when given Boolean type', () => {
      expect(DataTypeUtils.getMaskFromDataTypes([DataType.Boolean])).toBe(DataTypeMask.Boolean);
    });

    it('should return Date mask when given Date type', () => {
      expect(DataTypeUtils.getMaskFromDataTypes([DataType.Date])).toBe(DataTypeMask.Date);
    });

    it('should return Object mask when given Object type', () => {
      expect(DataTypeUtils.getMaskFromDataTypes([DataType.Object])).toBe(DataTypeMask.Object);
    });

    it('should return combined mask when given multiple types', () => {
      const expected =
        DataTypeMask.String | DataTypeMask.Number | DataTypeMask.Boolean | DataTypeMask.Date | DataTypeMask.Object;
      expect(
        DataTypeUtils.getMaskFromDataTypes([
          DataType.String,
          DataType.Number,
          DataType.Boolean,
          DataType.Date,
          DataType.Object,
        ])
      ).toBe(expected);
    });

    it('should return 0 when given only Array type since Array has no mask', () => {
      expect(DataTypeUtils.getMaskFromDataTypes([DataType.Array])).toBe(0);
    });

    it('should return 0 when given an empty array', () => {
      expect(DataTypeUtils.getMaskFromDataTypes([])).toBe(0);
    });
  });

  describe('dataTypeMatchesMask', () => {
    it('should return true when Number type matches Number mask', () => {
      expect(DataTypeUtils.dataTypeMatchesMask(DataType.Number, DataTypeMask.Number)).toBe(true);
    });

    it('should return true when String type matches String mask', () => {
      expect(DataTypeUtils.dataTypeMatchesMask(DataType.String, DataTypeMask.String)).toBe(true);
    });

    it('should return true when Boolean type matches Boolean mask', () => {
      expect(DataTypeUtils.dataTypeMatchesMask(DataType.Boolean, DataTypeMask.Boolean)).toBe(true);
    });

    it('should return true when Date type matches Date mask', () => {
      expect(DataTypeUtils.dataTypeMatchesMask(DataType.Date, DataTypeMask.Date)).toBe(true);
    });

    it('should return true when Object type matches Object mask', () => {
      expect(DataTypeUtils.dataTypeMatchesMask(DataType.Object, DataTypeMask.Object)).toBe(true);
    });

    it('should return false when Number type does not match String mask', () => {
      expect(DataTypeUtils.dataTypeMatchesMask(DataType.Number, DataTypeMask.String)).toBe(false);
    });

    it('should return false when String type does not match Number mask', () => {
      expect(DataTypeUtils.dataTypeMatchesMask(DataType.String, DataTypeMask.Number)).toBe(false);
    });

    it('should return true when type matches within a combined mask', () => {
      expect(DataTypeUtils.dataTypeMatchesMask(DataType.Number, DataTypeMask.Number | DataTypeMask.String)).toBe(true);
    });

    it('should return false when Array type is used since it has no mask mapping', () => {
      expect(
        DataTypeUtils.dataTypeMatchesMask(
          DataType.Array,
          DataTypeMask.Number | DataTypeMask.String | DataTypeMask.Boolean | DataTypeMask.Date | DataTypeMask.Object
        )
      ).toBe(false);
    });
  });

  describe('typeofTextFromDataType', () => {
    it('should return "number" when data type is Number', () => {
      expect(DataTypeUtils.typeofTextFromDataType(DataType.Number)).toBe('number');
    });

    it('should return "boolean" when data type is Boolean', () => {
      expect(DataTypeUtils.typeofTextFromDataType(DataType.Boolean)).toBe('boolean');
    });

    it('should return "string" when data type is String', () => {
      expect(DataTypeUtils.typeofTextFromDataType(DataType.String)).toBe('string');
    });

    it('should return "object" when data type is Object', () => {
      expect(DataTypeUtils.typeofTextFromDataType(DataType.Object)).toBe('object');
    });

    it('should return "object" when data type is Array', () => {
      expect(DataTypeUtils.typeofTextFromDataType(DataType.Array)).toBe('object');
    });

    it('should return empty string when data type is Date due to edge case', () => {
      expect(DataTypeUtils.typeofTextFromDataType(DataType.Date)).toBe('');
    });

    it('should return defined values for supported data types', () => {
      // COVERAGE_ONLY
      [DataType.Number, DataType.Boolean, DataType.String, DataType.Object, DataType.Array, DataType.Date].forEach(
        (dt) => expect(DataTypeUtils.typeofTextFromDataType(dt)).toBeDefined()
      );
      [DataType.Object, DataType.Array].forEach((dt) =>
        expect(DataTypeUtils.defaultValueFromDataType(dt)).toBeDefined()
      );
    });
  });
});
