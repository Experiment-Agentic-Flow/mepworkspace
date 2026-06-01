import { FieldPath } from './fieldpath';

describe('FieldPath', () => {

  describe('getValueFromPropertyPath', () => {
    it('should return undefined when dataItem is undefined', () => {
      expect(FieldPath.getValueFromPropertyPath(undefined, "test")).toBeUndefined();
    });

    it('should return undefined when dataItem is null', () => {
      expect(FieldPath.getValueFromPropertyPath(null, "test")).toBeUndefined();
    });

    it('should return the direct property value when path has no dots', () => {
      expect(FieldPath.getValueFromPropertyPath({ test: 1 }, "test")).toBe(1);
    });

    it('should return the nested property value when path uses dot notation', () => {
      expect(FieldPath.getValueFromPropertyPath({ test: { subTest: 1 } }, "test.subTest")).toBe(1);
    });

    it('should return undefined when intermediate path segment is not an object', () => {
      expect(FieldPath.getValueFromPropertyPath({ test: 1 }, "test.subTest")).toBeUndefined();
    });

    it('should return undefined when bracket notation path has missing closing bracket', () => {
      expect(FieldPath.getValueFromPropertyPath({ test: 1 }, "test[subSuTest")).toBeUndefined();
    });
  });

  describe('resolveRecordAndPropertyPath', () => {
    it('should return the intermediate record and leaf field name when path uses dot notation', () => {
      const subsubrec = { subsubTest: 1 };
      const subrec = { subTest: subsubrec };
      const rec = { test: subrec };
      const result = FieldPath.resolveRecordAndPropertyPath(rec, "test.subTest");
      expect(result).toBeDefined();
      expect(result.fieldName).toBe("subTest");
      expect(result.record).toBe(subrec);
      expect(result.record.subTest).toBe(subsubrec);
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
    it('should return undefined when dataItem is undefined', () => {
      expect(FieldPath.setValueFromPropertyPath(undefined, "test", 1)).toBeUndefined();
    });

    it('should return undefined when dataItem is null', () => {
      expect(FieldPath.setValueFromPropertyPath(null, "test", 1)).toBeUndefined();
    });

    it('should delete the property when value is undefined for a direct property', () => {
      const rec: any = { test: 42 };
      FieldPath.setValueFromPropertyPath(rec, "test", undefined);
      expect(rec.test).toBeUndefined();
      expect(Object.prototype.hasOwnProperty.call(rec, 'test')).toBe(false);
    });

    it('should set a direct property value when path has no dots', () => {
      const rec = { test: 1 };
      FieldPath.setValueFromPropertyPath(rec, "test", 2);
      expect(rec.test).toBe(2);
    });

    it('should set a nested property value when path uses dot notation', () => {
      const rec = { test: { subTest: 1 } };
      FieldPath.setValueFromPropertyPath(rec, "test.subTest", 2);
      expect(rec.test.subTest).toBe(2);
    });

    it('should return the parent record when setting a nested path successfully', () => {
      const rec = { test: { subTest: 1 } };
      const result = FieldPath.setValueFromPropertyPath(rec, "test.subTest", 2);
      expect(result).toBe(rec.test);
      expect(rec.test.subTest).toBe(2);
    });

    it('should return undefined when an intermediate path segment is not an object', () => {
      const rec = { test: 1 };
      expect(FieldPath.setValueFromPropertyPath(rec, "test.subTest", 2)).toBeFalsy();
    });

    it('should create intermediate objects and return the intermediate record when setting a nested path on an empty object', () => {
      const rec: any = {};
      const result = FieldPath.setValueFromPropertyPath(rec, "test.subTest", 2);
      expect(result).toBeDefined();
      expect(rec.test).toBeDefined();
      expect(rec.test.subTest).toBe(2);
    });

    it('should create the sub-object when an intermediate property is null', () => {
      const rec: any = { test: null };
      FieldPath.setValueFromPropertyPath(rec, "test.subTest", 2);
      expect(rec.test.subTest).toBe(2);
    });
  });

  describe('getObjectPathLength', () => {
    it('should return 0 when path is undefined', () => {
      expect(FieldPath.getObjectPathLength(undefined)).toBe(0);
    });

    it('should return 0 when path is null', () => {
      expect(FieldPath.getObjectPathLength(null)).toBe(0);
    });

    it('should return 1 when path has no dots', () => {
      expect(FieldPath.getObjectPathLength('123')).toBe(1);
    });
  });

  describe('makeObjectPath', () => {
    it('should concatenate path segments with dot separators when multiple segments are provided', () => {
      const result = FieldPath.makeObjectPath("root", "child", "leaf", "node");
      expect(result).toBe("root.child.leaf.node");
    });

    it('should return only the first segment when no optional segments are provided', () => {
      expect(FieldPath.makeObjectPath("root")).toBe("root");
    });

    it('should join two segments with a dot when second segment is provided', () => {
      expect(FieldPath.makeObjectPath("root", "child")).toBe("root.child");
    });
  });

  describe('countPathParts', () => {
    it('should return the number of dot-separated parts when given a dotted path', () => {
      expect(FieldPath.countPathParts("a.b.c")).toBe(3);
    });

    it('should return 1 when path has no dots or brackets', () => {
      expect(FieldPath.countPathParts("abc")).toBe(1);
    });

    it('should count bracket notation as a separate part', () => {
      expect(FieldPath.countPathParts("a[0].b")).toBe(3);
    });

    it('should return 0 when path is an empty string', () => {
      expect(FieldPath.countPathParts("")).toBe(0);
    });
  });

  describe('sortPropertyPaths', () => {
    it('should sort paths by ascending number of parts when paths have different depths', () => {
      const paths = FieldPath.sortPropertyPaths(["a.b", "c"]);
      expect(paths[0]).toBe("c");
      expect(paths[1]).toBe("a.b");
    });

    it('should sort deeper paths after shallower paths when given mixed depth paths', () => {
      const result = FieldPath.sortPropertyPaths(["a.b.c", "a.b", "a"]);
      expect(result[0]).toBe("a");
      expect(result[1]).toBe("a.b");
      expect(result[2]).toBe("a.b.c");
    });
  });

  describe('getPropertyPathsFromObject', () => {
    it('should return a flat list of property names when object has only scalar values', () => {
      const paths = FieldPath.getPropertyPathsFromObject({ hello: "1", goodbye: "2" });
      expect(paths.length).toBe(2);
      expect(paths).toContain("hello");
      expect(paths).toContain("goodbye");
    });

    it('should return dotted leaf paths when object has nested properties', () => {
      const paths = FieldPath.getPropertyPathsFromObject({ hello: { a: "1", b: "2" } });
      expect(paths.length).toBe(2);
      expect(paths[0]).toBe("hello.a");
      expect(paths[1]).toBe("hello.b");
    });

    it('should prepend the soFar prefix to all paths when soFar is provided', () => {
      const paths = FieldPath.getPropertyPathsFromObject({ hello: { a: "1", b: "2" } }, undefined, "start");
      expect(paths.length).toBe(2);
      expect(paths[0]).toBe("start.hello.a");
      expect(paths[1]).toBe("start.hello.b");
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

    it('should return 0 when both single-segment paths differ', () => {
      expect(FieldPath.matchPartialPaths("test1", "test2")).toBe(0);
    });

    it('should return the count of matching leading segments when paths share a common prefix', () => {
      expect(FieldPath.matchPartialPaths("test.1.hello", "test.1.goodbye")).toBe(2);
    });

    it('should return the total segment count when both dotted paths are identical', () => {
      expect(FieldPath.matchPartialPaths("test.1.hello", "test.1.hello")).toBe(3);
    });
  });

  describe('getPartialObjectPath', () => {
    it('should return the first two segments when count is 2', () => {
      expect(FieldPath.getPartialObjectPath("test1.test2.test3", 2)).toBe("test1.test2");
    });

    it('should return the first segment when count is 1', () => {
      expect(FieldPath.getPartialObjectPath("test1.test2.test3", 1)).toBe("test1");
    });

    it('should return the full path when count exceeds number of segments', () => {
      expect(FieldPath.getPartialObjectPath("test1.test2.test3", 4)).toBe("test1.test2.test3");
    });

    it('should return an empty string when count is 0', () => {
      expect(FieldPath.getPartialObjectPath("test1.test2.test3", 0)).toBe("");
    });

    it('should return an empty string when path is undefined', () => {
      expect(FieldPath.getPartialObjectPath(undefined, 2)).toBe("");
    });
  });

  describe('combinePathArrays', () => {
    it('should return a single-element array when both arrays contain the same path', () => {
      const result = FieldPath.combinePathArrays(["A"], ["A"]);
      expect(result).toEqual(["A"]);
    });

    it('should return both paths when arrays contain different paths', () => {
      const result = FieldPath.combinePathArrays(["A"], ["B"]);
      expect(result).toEqual(["A", "B"]);
    });

    it('should return an empty array when non-array values are passed', () => {
      const result = FieldPath.combinePathArrays("A" as unknown as string[], "A" as unknown as string[]);
      expect(result.length).toEqual(0);
    });

    it('should return an empty array when both arguments are undefined', () => {
      const result = FieldPath.combinePathArrays(undefined, undefined);
      expect(result.length).toEqual(0);
    });
  });

  describe('downCaseIdentifierFirstCharacter', () => {
    it('should return an empty string when given an empty string', () => {
      expect(FieldPath.downCaseIdentifierFirstCharacter("")).toEqual("");
    });

    it('should lowercase the first character when given a PascalCase identifier', () => {
      expect(FieldPath.downCaseIdentifierFirstCharacter("PropertyName")).toEqual("propertyName");
    });

    it('should lowercase a single uppercase character', () => {
      expect(FieldPath.downCaseIdentifierFirstCharacter("P")).toEqual("p");
    });

    it('should return the same string when first character is already lowercase', () => {
      expect(FieldPath.downCaseIdentifierFirstCharacter("propertyName")).toEqual("propertyName");
    });
  });

});
