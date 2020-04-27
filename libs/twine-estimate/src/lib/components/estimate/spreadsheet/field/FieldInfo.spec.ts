import { FieldInfo } from './FieldInfo';
import { DataType } from './DataType';
import { FieldUtils } from './FieldUtils';

describe('FieldInfo', () => {
 
    beforeEach(() => {

    });
    
    it('should create', () => {
        let fieldInfo = new FieldInfo("total", "Total", DataType.Number, "left", 99, "");

        expect(fieldInfo).toBeTruthy();
        
        // check argument order
        expect(fieldInfo.fieldName).toBe("total");
        expect(fieldInfo.fieldDisplayName).toBe("Total");
        expect(fieldInfo.dataType).toBe(DataType.Number);
        expect(fieldInfo.align).toBe("left");
        expect(fieldInfo.width).toBe(99);
    });
    

});