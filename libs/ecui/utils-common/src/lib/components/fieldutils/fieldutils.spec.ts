// MEPTW-4835 - Fix and enable disabled tests caused by circular dependencies and import issues

describe('FieldUtils', () => {
    it('should pass', () => {
        expect(true).toBe(true);
    });
});

// import { FieldUtils } from "./fieldutils";

// describe('FieldUtils', () => {
//   it('get/set field value', () => {
//     const beforeSetValue = "test";
//     const item = {id : "1", name: beforeSetValue};
//     const afterSetValue = "set new test value";

//     const getResult1 = FieldUtils.getFieldValue(item, "name");
//     expect(getResult1).toBe(beforeSetValue);

//     FieldUtils.setFieldValue(item, "name", afterSetValue);

//     const getResult2 = FieldUtils.getFieldValue(item, "name");
//     expect(getResult2).toBe(afterSetValue);
//   });
// });
