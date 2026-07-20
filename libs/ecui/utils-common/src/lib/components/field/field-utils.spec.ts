import { FieldUtils } from './field-utils';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { FieldInfo, ValueToText, ColumnInfo, SortCompareMode } from '@hcworkspace/ecui/utils-common-model';

class WithGetter {
  get getter(): boolean {
    return false;
  }
  prop = true;
}

describe('FieldUtils', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    FieldUtils.comparisonLocale = 'en';
  });

  describe('getFieldValue and setFieldValue', () => {
    it('should get and set field values when given a data object', () => {
      const beforeSetValue = 'test';
      const item = { id: '1', name: beforeSetValue };
      const afterSetValue = 'set new test value';

      const getResult1 = FieldUtils.getFieldValue(item, 'name');
      expect(getResult1).toBe(beforeSetValue);

      FieldUtils.setFieldValue(item, 'name', afterSetValue);

      const getResult2 = FieldUtils.getFieldValue(item, 'name');
      expect(getResult2).toBe(afterSetValue);
    });
  });

  describe('toLocaleLowerCase', () => {
    it('should convert text to lowercase when using different locales', () => {
      let result = FieldUtils.toLocaleLowerCase('Name');
      expect(result).toBe('name');
      result = FieldUtils.toLocaleLowerCase('');
      expect(result).toBe('');
      FieldUtils.comparisonLocale = 'en-CA';
      result = FieldUtils.toLocaleLowerCase('Name');
      expect(result).toBe('name');
      FieldUtils.comparisonLocale = 'de-DE';
      result = FieldUtils.toLocaleLowerCase('Ü');
      expect(result).toBe('ü');
    });
  });

  describe('toLocaleUpperCase', () => {
    it('should convert text to uppercase when using different locales', () => {
      let result = FieldUtils.toLocaleUpperCase('Name');
      expect(result).toBe('NAME');
      result = FieldUtils.toLocaleUpperCase('');
      expect(result).toBe('');
      FieldUtils.comparisonLocale = 'en-CA';
      result = FieldUtils.toLocaleUpperCase('Name');
      expect(result).toBe('NAME');
      FieldUtils.comparisonLocale = 'de-DE';
      result = FieldUtils.toLocaleUpperCase('ü');
      expect(result).toBe('Ü');
    });
  });

  describe('toLocaleNumberString', () => {
    it('should convert numbers to locale string when using different locales', () => {
      let result = FieldUtils.toLocaleNumberString(undefined);
      expect(result).toBe('0');
      result = FieldUtils.toLocaleNumberString(0);
      expect(result).toBe('0');
      FieldUtils.comparisonLocale = 'en-CA';
      result = FieldUtils.toLocaleNumberString(1.5);
      expect(result).toBe('1.5');
      FieldUtils.comparisonLocale = 'de-DE';
      result = FieldUtils.toLocaleNumberString(1.5);
      expect(result).toBe('1,5');
    });
  });

  it('should parse curly key field names when given template strings', () => {
    FieldUtils.getCurlyKeyFieldNames('test');

    const ckName = FieldUtils.getFieldNameAsCurlyKey('test');
    const found = FieldUtils.getCurlyKeyFieldNames('   ' + ckName + '   ' + ckName);

    expect(found.length).toBe(2);

    const value = FieldUtils.getCurlyKeyFieldNames('{{');
    expect(value.length).toBe(1);
  });

  it('should resolve curly key field names when substituting values from a record', () => {
    const value = FieldUtils.resolveFieldNameCurlyKeys(undefined, undefined, '{{test}}', DataType.String, {
      ['test']: DataType.String,
    });
    expect(value).toBe('');

    // converts number field value to string output
    const rec3 = { test: 7 };
    const value3 = FieldUtils.resolveFieldNameCurlyKeys(rec3, undefined, '{{test}}', DataType.String);

    expect(value3).toBe('7');

    // converts boolean field value to string output
    const rec4 = { test: true };
    const value4 = FieldUtils.resolveFieldNameCurlyKeys(rec4, undefined, '{{test}}', DataType.String);

    expect(typeof value4).toBe('string');
    expect(value4).toBeTruthy();

    // undefined field with Number dataType in map defaults to 0
    const numResult = FieldUtils.resolveFieldNameCurlyKeys(
      { test: undefined },
      undefined,
      '{{test}}',
      DataType.Number,
      {
        test: DataType.Number,
      }
    );
    expect(numResult).toBe('0');

    // undefined field with Boolean dataType in map defaults to false text
    const boolResult = FieldUtils.resolveFieldNameCurlyKeys(
      { test: undefined },
      undefined,
      '{{test}}',
      DataType.Boolean,
      {
        test: DataType.Boolean,
      }
    );
    expect(typeof boolResult).toBe('string');

    // undefined field with String dataType in map defaults to empty string
    const strResult = FieldUtils.resolveFieldNameCurlyKeys(
      { test: undefined },
      undefined,
      '{{test}}',
      DataType.String,
      {
        test: DataType.String,
      }
    );
    expect(strResult).toBe('');

    // input without curly keys returns the raw string value
    const rawResult = FieldUtils.resolveFieldNameCurlyKeys({ test: undefined }, undefined, 'test', DataType.String, {
      test: DataType.String,
    });
    expect(rawResult).toBe('test');

    // undefined field when key not found in dataTypeMap returns empty string
    const missingMapResult = FieldUtils.resolveFieldNameCurlyKeys(
      { test: undefined },
      undefined,
      '{{test}}',
      DataType.String,
      {
        type: DataType.String,
      }
    );
    expect(missingMapResult).toBe('');
  });

  it('should compare fields correctly when using normal sort mode', () => {
    const sorts = [
      { fieldName: 'name', dataType: DataType.String, descending: false, compareMode: SortCompareMode.Normal },
      { fieldName: 'code', dataType: DataType.String, descending: true, compareMode: SortCompareMode.Normal },
    ];

    const orderOverride = (rec: object, fieldName: string, dataType: DataType, value: any) => 1;
    const fieldGetter = (rec: object, fieldName: string) => 1;
    let cmp = FieldUtils.compareFields(
      { name: 2, code: '2' },
      { name: 1, code: '3' },
      sorts,
      fieldGetter,
      orderOverride
    );

    expect(cmp).toEqual(0);

    cmp = FieldUtils.compareFields({ name: 2, code: '2' }, { name: 1, code: '3' }, sorts, undefined, orderOverride);

    expect(cmp).toEqual(1);

    cmp = FieldUtils.compareFields({ name: 1, code: '3' }, { name: 2, code: '2' }, sorts, fieldGetter, orderOverride);

    expect(cmp).toEqual(0);
    const boolSort = {
      fieldName: 'field',
      dataType: DataType.Boolean,
      descending: false,
      compareMode: SortCompareMode.Normal,
    };
    cmp = FieldUtils.compareFields({ field: false }, { field: true }, [boolSort]);
    expect(cmp).toBe(-1);

    const today = new Date(Date.now());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const dateSort = {
      fieldName: 'field',
      dataType: DataType.Date,
      descending: false,
      compareMode: SortCompareMode.Normal,
    };
    cmp = FieldUtils.compareFields({ field: yesterday }, { field: today }, [dateSort]);
    expect(cmp).toBe(-1);
  });

  it('should handle undefined values when comparing fields', () => {
    let sorts = [
      { fieldName: 'name', dataType: DataType.String, descending: false, compareMode: SortCompareMode.Normal },
      { fieldName: 'code', dataType: DataType.String, descending: true, compareMode: SortCompareMode.Normal },
    ];
    let cmp = FieldUtils.compareFields({ name: undefined, code: '2' }, { name: 1, code: '3' }, sorts);

    expect(cmp).toBeLessThan(0);

    cmp = FieldUtils.compareFields({ name: 1, code: '3' }, { name: undefined, code: '2' }, sorts);

    expect(cmp).toBeGreaterThan(0);

    const cmp1 = FieldUtils.compareFields({ name: 1, code: '3' }, undefined, sorts);

    expect(cmp1).toBeGreaterThan(0);

    const sort = {
      fieldName: 'name',
      dataType: DataType.String,
      descending: false,
      compareMode: SortCompareMode.Normal,
    };

    sort.descending = true;
    sorts = [sort];
    cmp = FieldUtils.compareFields({ name: 1, code: '3' }, { name: 2, code: '2' }, sorts);

    [true, false].forEach((desc) => {
      sort.descending = desc;
      expect(FieldUtils.compareFields({ name: undefined }, { name: null }, sorts)).toBe(0);
      expect(FieldUtils.compareFields({ name: undefined }, { name: '2' }, sorts)).not.toBe(0);
      expect(FieldUtils.compareFields({ name: '3' }, { name: null }, sorts)).not.toBe(0);
      expect(FieldUtils.compareFields({ name: '3' }, { name: '' }, sorts)).not.toBe(0);
      expect(FieldUtils.compareFields({ name: '' }, { name: '2' }, sorts)).not.toBe(0);
      expect(FieldUtils.compareFields({ name: '2' }, { name: '2' }, sorts)).toBe(0);
    });

    sorts[0].compareMode = SortCompareMode.NonSmartNumber;
    expect(FieldUtils.compareFields({ name: '3' }, { name: '2' }, sorts)).not.toBe(0);
    expect(FieldUtils.compareFields({ name: '2' }, { name: '3' }, sorts)).not.toBe(0);

    sorts[0].compareMode = SortCompareMode.NonLocale;
    expect(FieldUtils.compareFields({ name: '3' }, { name: '2' }, sorts)).toBeGreaterThan(0);
    expect(FieldUtils.compareFields({ name: '2' }, { name: '3' }, sorts)).toBeLessThan(0);
  });

  it('should compare values correctly when using compareValues', () => {
    expect(FieldUtils.compareValues(undefined, undefined)).toBe(0);
    expect(FieldUtils.compareValues('a', 'a')).toBe(0);
    expect(FieldUtils.compareValues('a', 'b')).toBeLessThan(0);
    expect(FieldUtils.compareValues('b', 'a')).toBeGreaterThan(0);
    // descending reverses order
    expect(FieldUtils.compareValues('a', 'b', DataType.String, true)).toBeGreaterThan(0);
    // mixed types: number 1 vs string '2' with descending → result > 0
    const value1 = FieldUtils.compareValues(1, '2', DataType.String, true, SortCompareMode.NonSmartNumber);
    expect(value1).toBe(1);
  });

  it('should return field display name when field exists in info array', () => {
    const fieldInfo = [{ fieldName: 'test', fieldDisplayName: 'test11', dataType: DataType.String }];
    const value = FieldUtils.getFieldDisplayName(fieldInfo, 'test');
    expect(value).toBe('test11');

    const value1 = FieldUtils.getFieldDisplayName(fieldInfo, 'name');
    expect(value1).toBe('name');

    const value2 = FieldUtils.getFieldDisplayName(undefined, 'test');
    expect(value2).toBe('test');
  });

  it('should store and retrieve comparison locale when set', () => {
    FieldUtils.comparisonLocale = 'nl';
    const value = FieldUtils.comparisonLocale;
    expect(value).toBe('nl');
  });

  it('should resolve field info value to text when using value-to-text map', () => {
    const colData: ColumnInfo = {
      fieldName: 'abc',
      fieldDisplayName: 'A B C',
      dataType: DataType.String,
      width: 20,
    } as ColumnInfo;
    colData.valueToTextMap = [
      { value: 'left', text: 'left_icon' },
      { value: true, text: 'True' },
    ];
    const iconName = FieldUtils.resolveFieldInfoValueToTextMap(colData, 'left');
    expect(iconName).toBe('left_icon');

    colData.dataType = DataType.Number;
    // 'fieldName' is truthy and there's a true-mapped entry → returns the true-mapped text
    expect(FieldUtils.resolveFieldInfoValueToTextMap(colData, 'fieldName')).toBe('True');

    colData.dataType = DataType.Object;
    colData.valueToTextMap = [{ value: false, text: 'False' }];
    // undefined is falsy and there's a false-mapped entry → returns the false-mapped text
    expect(FieldUtils.resolveFieldInfoValueToTextMap(colData, undefined)).toBe('False');

    let fieldinfo = new FieldInfo('name', 'Name', DataType.Object);
    let text = FieldUtils.resolveFieldInfoValueToTextMap(fieldinfo, 'name');
    expect(text).toEqual('');

    fieldinfo.valueToTextMap = [new ValueToText('name', 'false')];
    text = FieldUtils.resolveFieldInfoValueToTextMap(fieldinfo, 'name');
    expect(text).toEqual('false');

    fieldinfo.valueToTextMap = [new ValueToText(true, 'entryTrue')];
    text = FieldUtils.resolveFieldInfoValueToTextMap(fieldinfo, 'value');
    expect(text).toEqual('entryTrue');

    fieldinfo.valueToTextMap = [new ValueToText(false, 'entryfalse')];
    text = FieldUtils.resolveFieldInfoValueToTextMap(fieldinfo, undefined);
    expect(text).toEqual('entryfalse');

    fieldinfo = new FieldInfo('name', 'Name', DataType.Date);
    text = FieldUtils.resolveFieldInfoValueToTextMap(fieldinfo, 'test');
    expect(text).toEqual('');

    fieldinfo = new FieldInfo('name', 'Name', DataType.Object);
    fieldinfo.valueToTextMap = [new ValueToText(false, 'entryfalse')];
    text = FieldUtils.resolveFieldInfoValueToTextMap(fieldinfo, 'name');
    expect(text).toEqual('');

    fieldinfo = new FieldInfo('name', 'Name', DataType.Boolean);
    fieldinfo.valueToTextMap = [new ValueToText(false, 'entryfalse')];
    text = FieldUtils.resolveFieldInfoValueToTextMap(fieldinfo, 'name');
    expect(text).toEqual('');
  });

  it('should compare strings correctly when using locale-aware comparison', () => {
    expect(FieldUtils.compareStrings('1', '2', false)).toBe(-1);
    let result = FieldUtils.compareStrings('113', '112', false);
    expect(result).toBe(1);

    result = FieldUtils.compareStrings('113', '112', false, true);
    expect(result).toBe(1);

    result = FieldUtils.compareStrings('113', '112', true, true);
    expect(result).toBe(1);

    result = FieldUtils.compareStrings('a', 'b', false, false);
    expect(result).toBe(-1);

    result = FieldUtils.compareStrings('1', 'a', false, false);
    expect(result).toBe(-1);
  });

  it('should compare code and name when sorting wbs items', () => {
    const a = { code: '', name: '' };
    const b = { code: '', name: '' };
    expect(FieldUtils.compareCodeAndName(a, b)).toBe(0);
    a.code = 'a';
    expect(FieldUtils.compareCodeAndName(a, b)).toBe(1);
    b.code = 'b';
    expect(FieldUtils.compareCodeAndName(a, b)).toBe(-1);
    // when codes are equal, name is used as tiebreaker
    a.code = 'x';
    b.code = 'x';
    a.name = 'alpha';
    b.name = 'beta';
    expect(FieldUtils.compareCodeAndName(a, b)).toBeLessThan(0);
    expect(FieldUtils.compareCodeAndName(b, a)).toBeGreaterThan(0);
    a.name = 'same';
    b.name = 'same';
    expect(FieldUtils.compareCodeAndName(a, b)).toBe(0);
  });

  it('should apply JSON patch operations when modifying data items', () => {
    const data = { id: '1', name: 'hello' };
    FieldUtils.applyJsonPatch(data, { path: 'name', op: 'add', value: 'goodbye' });
    expect(data.name).toBe('goodbye');
    FieldUtils.applyJsonPatch(data, { path: 'name', op: 'replace', value: 'hi' });
    expect(data.name).toBe('hi');

    FieldUtils.applyJsonPatch(data, { path: 'id', op: 'move', from: 'name' });
    expect(data.id).toBe('hi');

    FieldUtils.applyJsonPatch(data, { path: 'id', op: 'remove' });
    expect(data.id).toBe(undefined);

    FieldUtils.applyJsonPatch(data, { path: 'id', op: 'copy' });
    expect(data.id).toBe(undefined);
  });

  it('should convert slash path to dotted path when path contains slashes', () => {
    expect(FieldUtils.slashPathToDottedPath('1/2')).toBe('1.2');
    expect(FieldUtils.slashPathToDottedPath('/1/2')).toBe('1.2');
  });

  it('should get field value after setting it when using property paths', () => {
    const data = { id: '1', name: 'hello' };
    FieldUtils.setFieldValue(data, 'name', 'name');
    expect(FieldUtils.getFieldValue(data, 'id')).toEqual('1');
    expect(FieldUtils.getFieldValue(data, 'name')).toEqual('name');
  });

  it('should generate unique copy name when creating duplicate items', () => {
    let result: string;

    result = FieldUtils.getCopyOfName('hello', ['name1', 'name2'], 100, 'copy [[name]]', 'copy [[count]] [[name]]');
    expect(result).toEqual('copy hello');

    result = FieldUtils.getCopyOfName(
      'hello',
      ['name1', 'copy hello'],
      100,
      'copy [[name]]',
      'copy [[count]] [[name]]'
    );
    expect(result).toEqual('copy 2 hello');

    result = FieldUtils.getCopyOfName(
      'hello',
      ['copy 2 hello', 'copy hello'],
      100,
      'copy [[name]]',
      'copy [[count]] [[name]]'
    );
    expect(result).toEqual('copy 3 hello');

    result = FieldUtils.getCopyOfName(
      'hello',
      ['copy 2 hello', 'copy hello'],
      100,
      'copy [[name!]]',
      'copy [[count!]] [[name!]]',
      '[[name!]]',
      '[[count!]]'
    );
    expect(result).toEqual('copy 3 hello');

    result = FieldUtils.getCopyOfName('hello', ['name1', 'name2'], 8, 'copy [[name]]', 'copy [[count]] [[name]]');
    expect(result).toEqual('copy hel');

    // result = FieldUtils.getCopyOfName("hello", ["copy 2 hello","copy hello"], 8, "copy [[name]]", "copy [[count]] [[name]]");
    // expect(result).toEqual("copy 3 h");
  });

  it('should shorten WBS field display name when name has colon separator', () => {
    let result: string;

    result = FieldUtils.shortenWbsFieldDisplayName('My Wbs: Level 1', 'Level');
    expect(result).toEqual('My Wbs 1');

    result = FieldUtils.shortenWbsFieldDisplayName('My Wbs: My Wbs 1');
    expect(result).toEqual('My Wbs 1');
  });

  it('should return true when two strings match case-insensitively', () => {
    let result: boolean;

    result = FieldUtils.sameLocaleLowerCase('a', 'A');
    expect(result).toEqual(true);

    result = FieldUtils.sameLocaleLowerCase('a', 'b');
    expect(result).toEqual(false);

    result = FieldUtils.sameLocaleLowerCase(undefined, 'A');
    expect(result).toEqual(false);

    result = FieldUtils.sameLocaleLowerCase(undefined, undefined);
    expect(result).toEqual(true);
  });

  it('should find text in string when searching with various match options', () => {
    let found = FieldUtils.findTextIn('hello', 'hell', false, false);
    expect(found).toBe(true);

    found = FieldUtils.findTextIn('hello', 'hell', false, true);
    expect(found).toBe(false);

    found = FieldUtils.findTextIn('hell o', 'hell', false, true);
    expect(found).toBe(true);

    found = FieldUtils.findTextIn('hello', 'Hell', true, false);
    expect(found).toBe(false);

    // empty or null findIn returns false
    expect(FieldUtils.findTextIn('', 'hell', false, false)).toBe(false);
    expect(FieldUtils.findTextIn(null, 'hell', false, false)).toBe(false);
  });

  it('should capitalize first letter when given a lowercase string', () => {
    expect(FieldUtils.toCapitalized('hello')).toBe('Hello');
  });

  it('should locale-capitalize first letter when given a lowercase string', () => {
    expect(FieldUtils.toLocaleCapitalized('hello')).toBe('Hello');
    // non-English locale uses toLocaleUpperCase for first letter
    FieldUtils.comparisonLocale = 'de-DE';
    expect(FieldUtils.toLocaleCapitalized('über')).toBe('Über');
  });

  it('should return fixed-length text when given a length', () => {
    expect(FieldUtils.getLengthText(1)).toBe('A00');
    expect(FieldUtils.getLengthText(2)).toBe('A0001');
    expect(FieldUtils.getLengthText(0)).toBe('A');
  });

  it('should return a unique GUID string when called', () => {
    expect(FieldUtils.createGuidString().length).toBeGreaterThan(20);
  });

  it('should detect own property or getter when checking object properties', () => {
    let obj = new WithGetter();
    expect(FieldUtils.hasOwnPropertyOrGetter(obj, 'getter')).toBe(true);
    expect(FieldUtils.hasOwnPropertyOrGetter(obj, 'getterz')).toBe(false);
    expect(FieldUtils.hasOwnPropertyOrGetter(obj, 'prop')).toBe(true);
  });
});
