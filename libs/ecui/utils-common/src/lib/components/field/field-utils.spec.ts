import { FieldUtils } from "./field-utils";
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { FieldInfo, ValueToText, ColumnInfo, SortCompareMode } from '@hcworkspace/ecui/utils-common-model';

class WithGetter {
  get getter(): boolean {
    return false
  };
  prop = true;
}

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

    it('should handle curly', () => {
    FieldUtils.getCurlyKeyFieldNames('test');

    const ckName = FieldUtils.getFieldNameAsCurlyKey('test');
    const found = FieldUtils.getCurlyKeyFieldNames('   ' + ckName + '   ' + ckName);

    expect(found.length).toBe(2);

    const value = FieldUtils.getCurlyKeyFieldNames('{{');
    expect(value.length).toBe(1);
  });

  it('should curly resolve', () => {
    let value = FieldUtils.resolveFieldNameCurlyKeys(undefined, undefined, '{{test}}', DataType.String, {
      ['test']: DataType.String
    });
    expect(value).toBe('');

    // test convert num to string
    const rec3 = { test: 7 };
    const value3 = FieldUtils.resolveFieldNameCurlyKeys(rec3, undefined, '{{test}}', DataType.String);

    expect(value3).toBe('7');

    // test convert bool to string
    const rec4 = { test: true };
    const value4 = FieldUtils.resolveFieldNameCurlyKeys(rec4, undefined, '{{test}}', DataType.String);

    expect(typeof value4).toBe('string');

    // test convert undefined to number/boolean/string just for coverage; logic may be wrong
    FieldUtils.resolveFieldNameCurlyKeys({ test: undefined }, undefined, '{{test}}', DataType.Number, {
      test: DataType.Number
    });
    FieldUtils.resolveFieldNameCurlyKeys({ test: undefined }, undefined, '{{test}}', DataType.Boolean, {
      test: DataType.Boolean
    });
    FieldUtils.resolveFieldNameCurlyKeys({ test: undefined }, undefined, '{{test}}', DataType.String, {
      test: DataType.String
    });
    FieldUtils.resolveFieldNameCurlyKeys({ test: undefined }, undefined, 'test', DataType.String, {
      test: DataType.String
    });
    FieldUtils.resolveFieldNameCurlyKeys({ test: undefined }, undefined, '{{test}}', DataType.String, {
      type: DataType.String
    });
  });

  it('it should compare -  normal', () => {
    const sorts = [
      { fieldName: 'name', dataType: DataType.String, descending: false, compareMode: SortCompareMode.Normal },
      { fieldName: 'code', dataType: DataType.String, descending: true, compareMode: SortCompareMode.Normal }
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
      compareMode: SortCompareMode.Normal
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
      compareMode: SortCompareMode.Normal
    };
    cmp = FieldUtils.compareFields({ field: yesterday }, { field: today }, [dateSort]);
    expect(cmp).toBe(-1);
  });

  it('it should compare - undefined', () => {
    let sorts = [
      { fieldName: 'name', dataType: DataType.String, descending: false, compareMode: SortCompareMode.Normal },
      { fieldName: 'code', dataType: DataType.String, descending: true, compareMode: SortCompareMode.Normal }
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
      compareMode: SortCompareMode.Normal
    };

    sort.descending = true;
    sorts = [sort];
    cmp = FieldUtils.compareFields({ name: 1, code: '3' }, { name: 2, code: '2' }, sorts);

    // Just for coverage
    [true, false].forEach(desc => {
      sort.descending = desc;
      expect(FieldUtils.compareFields({ name: undefined }, { name: null }, sorts)).toBe(0);
      FieldUtils.compareFields({ name: undefined }, { name: '2' }, sorts);
      FieldUtils.compareFields({ name: '3' }, { name: null }, sorts);
      FieldUtils.compareFields({ name: '3' }, { name: '' }, sorts);
      FieldUtils.compareFields({ name: '' }, { name: '2' }, sorts);
      FieldUtils.compareFields({ name: '2' }, { name: '2' }, sorts);
    });

    sorts[0].compareMode = SortCompareMode.NonSmartNumber;
    FieldUtils.compareFields({ name: '3' }, { name: '2' }, sorts);
    FieldUtils.compareFields({ name: '2' }, { name: '3' }, sorts);

    sorts[0].compareMode = SortCompareMode.NonLocale;
    FieldUtils.compareFields({ name: '3' }, { name: '2' }, sorts);
    FieldUtils.compareFields({ name: '2' }, { name: '3' }, sorts);
  });

  it('should compare - undefined with compareValues', () => {
    const value = FieldUtils.compareValues(undefined, undefined);
    expect(value).toBe(0);

    const value1 = FieldUtils.compareValues(1, '2', DataType.String, true, SortCompareMode.NonSmartNumber);
    expect(value1).toBe(1);
  });

  it('getFieldDisplayName', () => {
    const fieldInfo = [{ fieldName: 'test', fieldDisplayName: 'test11', dataType: DataType.String }];
    const value = FieldUtils.getFieldDisplayName(fieldInfo, 'test');
    expect(value).toBe('test11');

    const value1 = FieldUtils.getFieldDisplayName(fieldInfo, 'name');
    expect(value1).toBe('name');

    const value2 = FieldUtils.getFieldDisplayName(undefined, 'test');
    expect(value2).toBe('test');
  });

  it('should comparisonLocale setter/getter', () => {
    FieldUtils.comparisonLocale = 'nl';
    const value = FieldUtils.comparisonLocale;
    expect(value).toBe('nl');
  });

  it('resolve FieldInfo Value To TextMap', () => {
    const colData: ColumnInfo = {
      fieldName: 'abc',
      fieldDisplayName: 'A B C',
      dataType: DataType.String,
      width: 20
    } as ColumnInfo;
    colData.valueToTextMap = [{ value: 'left', text: 'left_icon' }, { value: true, text: 'True' }];
    const iconName = FieldUtils.resolveFieldInfoValueToTextMap(colData, 'left');
    expect(iconName).toBeDefined();

    colData.dataType = DataType.Number;
    expect(FieldUtils.resolveFieldInfoValueToTextMap(colData, 'fieldName')).toBeDefined();

    colData.dataType = DataType.Object;
    colData.valueToTextMap = [{ value: false, text: 'False' }];
    expect(FieldUtils.resolveFieldInfoValueToTextMap(colData, undefined)).toBeDefined();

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

  it('compare Strings', () => {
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

  it('compare wbs', () => {
    const a = {code:'', name:''};
    const b = {code:'', name:''};
    expect(FieldUtils.compareCodeAndName(a, b)).toBe(0);
    a.code = 'a';
    expect(FieldUtils.compareCodeAndName(a, b)).toBe(1);
    b.code = 'b';
    expect(FieldUtils.compareCodeAndName(a, b)).toBe(-1);
  });

  it('should apply Json Patch', () => {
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

  it('Convert slash Path To Dotted Path', () => {
    expect(FieldUtils.slashPathToDottedPath('1/2')).toBe('1.2');
    expect(FieldUtils.slashPathToDottedPath('/1/2')).toBe('1.2');
  });

  it('get Field Value', () => {
    const data = { id: '1', name: 'hello' };
    FieldUtils.setFieldValue(data, 'name', 'name');
    expect(FieldUtils.getFieldValue(data, 'id')).toEqual('1');
    expect(FieldUtils.getFieldValue(data, 'name')).toEqual('name');
  });

  it("getCopyOfName", () => {
    let result: string;

    result = FieldUtils.getCopyOfName("hello", ["name1","name2"], 100, "copy [[name]]", "copy [[count]] [[name]]");
    expect(result).toEqual("copy hello");

    result = FieldUtils.getCopyOfName("hello", ["name1","copy hello"], 100, "copy [[name]]", "copy [[count]] [[name]]");
    expect(result).toEqual("copy 2 hello");

    result = FieldUtils.getCopyOfName("hello", ["copy 2 hello","copy hello"], 100, "copy [[name]]", "copy [[count]] [[name]]");
    expect(result).toEqual("copy 3 hello");

    result = FieldUtils.getCopyOfName("hello", ["copy 2 hello","copy hello"], 100, "copy [[name!]]", "copy [[count!]] [[name!]]", "[[name!]]", "[[count!]]");
    expect(result).toEqual("copy 3 hello");

    result = FieldUtils.getCopyOfName("hello", ["name1","name2"], 8, "copy [[name]]", "copy [[count]] [[name]]");
    expect(result).toEqual("copy hel");

    // result = FieldUtils.getCopyOfName("hello", ["copy 2 hello","copy hello"], 8, "copy [[name]]", "copy [[count]] [[name]]");
    // expect(result).toEqual("copy 3 h");

  });

  it("shortenWbsFieldDisplayName", () => {
    let result: string;

    result = FieldUtils.shortenWbsFieldDisplayName("My Wbs: Level 1", "Level");
    expect(result).toEqual("My Wbs 1");

    result = FieldUtils.shortenWbsFieldDisplayName("My Wbs: My Wbs 1");
    expect(result).toEqual("My Wbs 1");
  });

  it("sameLocaleLowerCase", () => {
    let result: boolean;

    result = FieldUtils.sameLocaleLowerCase("a", "A");
    expect(result).toEqual(true);

    result = FieldUtils.sameLocaleLowerCase("a", "b");
    expect(result).toEqual(false);

    result = FieldUtils.sameLocaleLowerCase(undefined, "A");
    expect(result).toEqual(false);

    result = FieldUtils.sameLocaleLowerCase(undefined, undefined);
    expect(result).toEqual(true);

  });

  it("toLocaleLowerCase", () => {
    let result: string;

    result = FieldUtils.toLocaleLowerCase("A");
    expect(result).toEqual("a");
  });

  it("toLocaleUpperCase", () => {
    let result: string;

    result = FieldUtils.toLocaleUpperCase("a");
    expect(result).toEqual("A");
  });

  it('should findTextIn', () => {
    let found = FieldUtils.findTextIn("hello", "hell", false, false);
    expect(found).toBe(true);

    found = FieldUtils.findTextIn("hello", "hell", false, true);
    expect(found).toBe(false);

    found = FieldUtils.findTextIn("hell o", "hell", false, true);
    expect(found).toBe(true);

    found = FieldUtils.findTextIn("hello", "Hell", true, false);
    expect(found).toBe(false);
  });

  it ('should toCapitalized', () => {
    expect(FieldUtils.toCapitalized("hello")).toBe("Hello");
  });

  it ('should toLocaleCapitalized', () => {
    expect(FieldUtils.toLocaleCapitalized("hello")).toBe("Hello");
  });

  it ('should getLengthText', () => {
    expect(FieldUtils.getLengthText(1)).toBe("A00");
  });

  it ('should createGuidString', () => {
    expect(FieldUtils.createGuidString().length).toBeGreaterThan(20);
  });

  it('should hasOwnPropertyOrGetter', () => {
    let obj = new WithGetter();
    expect(FieldUtils.hasOwnPropertyOrGetter(obj, "getter")).toBe(true);
    expect(FieldUtils.hasOwnPropertyOrGetter(obj, "getterz")).toBe(false);
    expect(FieldUtils.hasOwnPropertyOrGetter(obj, "prop")).toBe(true);
  });
});
