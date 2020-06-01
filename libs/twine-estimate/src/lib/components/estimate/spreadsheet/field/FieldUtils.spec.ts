import { DataType } from './DataType';
import { FieldUtils } from './FieldUtils';
import { ViewSortInfo, GroupMode } from '../view/ViewInfo';

describe('FieldUtils', () => {
 
    beforeEach(() => {

    });

    it('should handle curly', () => {
        let ckName = FieldUtils.getFieldNameAsCurlyKey("test");
        let found = FieldUtils.getCurlyKeyFieldNames("   " + ckName + "   " + ckName);

        expect(found.length).toBe(2);

    });
    

    it('should curly resolve', () => {
        let rec = { test: 5 };
        let value = FieldUtils.resolveFieldNameCurlyKeys(rec, undefined, "{{test}}", DataType.Number);
    
        expect(value).toBe(5);

        // test malformed
        let rec2 = { test: 6 };
        let value2 = FieldUtils.resolveFieldNameCurlyKeys(rec2, undefined, "{{test", DataType.Number);
    
        expect(value2).toBe(6);

        // test convert num to string
        let rec3 = { test: 7 };
        let value3 = FieldUtils.resolveFieldNameCurlyKeys(rec3, undefined, "{{test}}", DataType.String);
    
        expect(value3).toBe("7");

        // test convert bool to string
        let rec4 = { test: true };
        let value4 = FieldUtils.resolveFieldNameCurlyKeys(rec4, undefined, "{{test}}", DataType.String);
    
        expect(typeof value4).toBe("string");

    });
    
    it('it should compare -  normal', () => {
        let sorts = [new ViewSortInfo("@", "name", "Name", DataType.Number, GroupMode.None), new ViewSortInfo("@", "code", "code", DataType.String, GroupMode.None),];
        let cmp = FieldUtils.compareFields({ name: 2, code: "2" }, { name: 1, code: "3" }, sorts);

        expect(cmp).toBeGreaterThan(0);

        cmp = FieldUtils.compareFields({ name: 1, code: "3" }, { name: 2, code: "2" }, sorts);

        expect(cmp).toBeLessThan(0);

    });


    it('it should compare - undefined', () => {
        let sorts = [new ViewSortInfo("@", "name", "Name", DataType.Number, GroupMode.None), new ViewSortInfo("@", "code", "code", DataType.String, GroupMode.None),];
        let cmp = FieldUtils.compareFields({ name: undefined, code: "2" }, { name: 1, code: "3" }, sorts);

        expect(cmp).toBeLessThan(0);

   
        cmp = FieldUtils.compareFields({ name: 1, code: "3" }, { name: undefined, code: "2" }, sorts);

        expect(cmp).toBeGreaterThan(0);

    });
});
