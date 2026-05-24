import { FieldPath } from './fieldpath';

describe('FieldPath', () => {

  describe('getValueFromPropertyPath', () => {
    it('should getValueFromPropertyPath', () => {
      const value1 = FieldPath.getValueFromPropertyPath(undefined, "test");
      expect(value1).toBeFalsy();

      const valueNull = FieldPath.getValueFromPropertyPath(null, "test");
      expect(valueNull).toBeFalsy();

      const value2 = FieldPath.getValueFromPropertyPath({ test: 1 }, "test");
      if (typeof value2 === "number") {
        expect(value2).toBe(1);
      }

      const value3 = FieldPath.getValueFromPropertyPath({ test: { subTest: 1 } }, "test.subTest");
      expect(typeof value3).toBe("number");
      if (typeof value3 === "number") {
        expect(value3).toBe(1);
      }

      const value4 = FieldPath.getValueFromPropertyPath({ test: 1 }, "test.subTest");
      expect(value4).toBeFalsy();

      const value5 = FieldPath.getValueFromPropertyPath({ test: 1 }, "test[subSuTest");
      expect(value5).toBe(undefined);
    });
  });

  describe('resolveRecordAndPropertyPath', () => {
    it('should resolveRecordAndPropertyPath', () => {
      const subsubrec = { subsubTest: 1 };
      const subrec = { subTest: subsubrec };
      const rec = { test: subrec };
      const value5 = FieldPath.resolveRecordAndPropertyPath(rec, "test.subTest");
      expect(value5.fieldName).toBe("subTest");
      expect(value5.record).toBe(subrec);
    });

    it('should check else part with resolveRecordAndPropertyPath', () => { // COVERAGE_ONLY
      const value = FieldPath.resolveRecordAndPropertyPath(undefined, "test.subTest");
      expect(value).toBe(undefined);

      const value1 = FieldPath.resolveRecordAndPropertyPath({}, "test[subTest]");
      expect(value1).toBeDefined();

      const value2 = FieldPath.resolveRecordAndPropertyPath({}, "subTest]");
      expect(value2).toBeDefined();
    });
  });

  describe('setValueFromPropertyPath', () => {
    it('should setValueFromPropertyPath', () => {
      const value1 = FieldPath.setValueFromPropertyPath(undefined, "test", 1);
      expect(value1).toBeFalsy();

      const valueNull = FieldPath.setValueFromPropertyPath(null, "test", 1);
      expect(valueNull).toBeFalsy();

      const rec1 = { test: 1 };
      const rec2 = { test: { subTest: 1 } };
      const rec3 = { test: null };

      FieldPath.setValueFromPropertyPath(rec1, "test", 2);
      expect(rec1.test).toBe(2);

      FieldPath.setValueFromPropertyPath(rec2, "test.subTest", 2);
      expect(rec2.test.subTest).toBe(2);

      const retVal1 = FieldPath.setValueFromPropertyPath(rec2, "test.subTest", 2);
      expect(retVal1).toBeTruthy();

      const retVal2 = FieldPath.setValueFromPropertyPath(rec1, "test.subTest", 2);
      expect(retVal2).toBeFalsy();

      const retVal3 = FieldPath.setValueFromPropertyPath({}, "test.subTest", 2);
      expect(retVal3).toBeDefined();

      FieldPath.setValueFromPropertyPath(rec3, "test.subTest", 2);
      expect(rec3.test.subTest).toBe(2);
    });
  });

  describe('getObjectPathLength', () => {
    it('should getObjectPathLength', () => {
      const value = FieldPath.getObjectPathLength(undefined);
      expect(value).toBe(0);

      const valueNull = FieldPath.getObjectPathLength(null);
      expect(valueNull).toBe(0);

      const value1 = FieldPath.getObjectPathLength('123');
      expect(value1).toBe(1);
    });
  });

  describe('makeObjectPath', () => {
    it('makeObjectPath', () => {
      const value = FieldPath.makeObjectPath("", "", "", "4");
      expect(value.length).toBeGreaterThan(0);
    });
  });

  describe('countPathParts', () => {
    it('countPathParts', () => {
      const length = FieldPath.countPathParts("a.b.c");
      expect(length).toBe(3);
    });
  });

  describe('sortPropertyPaths', () => {
    it('sortPropertyPaths', () => {
      const path = FieldPath.sortPropertyPaths(["a.b", "c"]);
      expect(path[0]).toBe("c");
    });
  });

  describe('getPropertyPathsFromObject', () => {
    it('getPropertyPathsFromObject', () => {
      let value = FieldPath.getPropertyPathsFromObject({hello: "1", goodbye: "2"});
      expect(value.length).toBe(2);
      value = FieldPath.getPropertyPathsFromObject({hello: { a: "1", b: "2"}});
      expect(value.length).toBe(2);
      expect(value[0]).toBe("hello.a");
      value = FieldPath.getPropertyPathsFromObject({hello: { a: "1", b: "2"}}, undefined, "start");
      expect(value.length).toBe(2);
      expect(value[0]).toBe("start.hello.a");
    });
  });

  describe('matchPartialPaths', () => {
    it('matchPartialPaths', () => {
      let result = FieldPath.matchPartialPaths("test", "test");
      expect(result).toBe(1);
      result = FieldPath.matchPartialPaths("test1", "test2");
      expect(result).toBe(0);
      result = FieldPath.matchPartialPaths("test.1.hello", "test.1.goodbye");
      expect(result).toBe(2);
      result = FieldPath.matchPartialPaths("test.1.hello", "test.1.hello");
      expect(result).toBe(3);
      result = FieldPath.matchPartialPaths("test.*.hello", "test.1.hello");
      expect(result).toBe(3);      
      result = FieldPath.matchPartialPaths("test.*.hello", "test.1.*");
      expect(result).toBe(3);      
    });
  });

  describe('getPartialObjectPath', () => {
    it('getPartialObjectPath', () => {
      let result = FieldPath.getPartialObjectPath("test1.test2.test3", 2);
      expect(result).toBe("test1.test2");
      result = FieldPath.getPartialObjectPath("test1.test2.test3", 1);
      expect(result).toBe("test1");
      result = FieldPath.getPartialObjectPath("test1.test2.test3", 4);
      expect(result).toBe("test1.test2.test3");
      result = FieldPath.getPartialObjectPath("test1.test2.test3", 0);
      expect(result).toBe("");
      result = FieldPath.getPartialObjectPath("test1.test2.test3", 0);
      expect(result).toBe("");
      result = FieldPath.getPartialObjectPath(undefined, 2);
      expect(result).toBe("");
    });
  });

  describe('combinePathArrays', () => {
    it('combinePathArrays', () => {
      let result: string[];

      result = FieldPath.combinePathArrays(["A"], ["A"]);
      expect(result.length).toEqual(1);

      result = FieldPath.combinePathArrays(["A"], ["B"]);
      expect(result.length).toEqual(2);

      result = FieldPath.combinePathArrays("A" as unknown as string[], "A" as unknown as string[]);
      expect(result.length).toEqual(0);

      result = FieldPath.combinePathArrays(undefined, undefined);
      expect(result.length).toEqual(0);
    });
  });

  describe('downCaseIdentifierFirstCharacter', () => {
    it('should downCaseIdentifierFirstCharacter', () => {
      let result: string;

      result = FieldPath.downCaseIdentifierFirstCharacter("");
      expect(result).toEqual("");

      result = FieldPath.downCaseIdentifierFirstCharacter("PropertyName");
      expect(result).toEqual("propertyName");

      result = FieldPath.downCaseIdentifierFirstCharacter("P");
      expect(result).toEqual("p");

      result = FieldPath.downCaseIdentifierFirstCharacter("propertyName");
      expect(result).toEqual("propertyName");
    });
  });

});
