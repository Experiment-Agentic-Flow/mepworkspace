import { FieldPath } from './FieldPath';
import { DataType } from './DataType';
import { FieldUtils } from './FieldUtils';

describe('FieldPath', () => {
 
    beforeEach(() => {

    });


    it('should getValueFromPropertyPath', () => {
        let value1 = FieldPath.getValueFromPropertyPath(undefined, "test");

        expect(value1).toBeFalsy();

        let value2 = FieldPath.getValueFromPropertyPath({ test: 1 }, "test");
        if (typeof value2 == "number")
            expect(value2).toBe(1);

        let value3 = FieldPath.getValueFromPropertyPath({ test: { subTest: 1 } }, "test.subTest");
        expect(typeof value3).toBe("number");
        if (typeof value3 == "number")
            expect(value3).toBe(1);

        let value4 = FieldPath.getValueFromPropertyPath({ test: 1 }, "test.subTest");
        expect(value4).toBeFalsy();
    });

    it('should resolveRecordAndPropertyPath', () => {
        let subsubrec = { subsubTest: 1 };
        let subrec = { subTest: subsubrec };
        let rec = { test: subrec };
        let value5 = FieldPath.resolveRecordAndPropertyPath(rec, "test.subTest");
        expect(value5.fieldName).toBe("subTest");
        expect(value5.record).toBe(subrec);
    });

    it('should setValueFromPropertyPath', () => {
        let value1 = FieldPath.setValueFromPropertyPath(undefined, "test", 1);

        expect(value1).toBeFalsy();

        let rec1 = { test: 1 };
        let rec2 = { test: { subTest: 1 } };
        
        FieldPath.setValueFromPropertyPath(rec1, "test", 2);
        expect(rec1.test).toBe(2);


        FieldPath.setValueFromPropertyPath(rec2, "test.subTest", 2);
        expect(rec2.test.subTest).toBe(2);

        let retVal1 = FieldPath.setValueFromPropertyPath(rec2, "test.subTest", 2);
        expect(retVal1).toBeTruthy();
        
        let retVal2 = FieldPath.setValueFromPropertyPath(rec1, "test.subTest", 2);
        expect(retVal2).toBeFalsy();
    });
});
