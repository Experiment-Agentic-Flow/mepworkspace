import { DataTypeUtils } from './datatype';
import { DataType, DataTypeMask } from '@hcworkspace/ecui/utils-common-model';

describe('DataTypeUtils', () => {

    beforeEach(() => {

    });

    describe('defaultValueFromDataType', () => {
        it('should defaultValueFromDataType', () => {

            expect(DataTypeUtils.defaultValueFromDataType(DataType.Number)).toBe(0);
            expect(DataTypeUtils.defaultValueFromDataType(DataType.String)).toBe("");
            expect(DataTypeUtils.defaultValueFromDataType(DataType.Boolean)).toBe(false);
            let value = DataTypeUtils.defaultValueFromDataType(DataType.Object);
            expect(typeof value).toBe("object");
            expect(Object.keys(value).length).toBe(0);
        });
    });

    describe('getDataTypesFromMask', () => {
        it('should getDataTypesFromMask', () => {

            expect(DataTypeUtils.getDataTypesFromMask(DataTypeMask.Number).length).toBe(1);
            expect(DataTypeUtils.getDataTypesFromMask(DataTypeMask.String).length).toBe(1);
            expect(DataTypeUtils.getDataTypesFromMask(DataTypeMask.Boolean).length).toBe(1);
            expect(DataTypeUtils.getDataTypesFromMask(DataTypeMask.Date).length).toBe(1);
            expect(DataTypeUtils.getDataTypesFromMask(DataTypeMask.Object).length).toBe(1);
            expect(DataTypeUtils.getDataTypesFromMask(DataTypeMask.String | DataTypeMask.Number).length).toBe(2);
        });
    });

    describe('getMaskFromDataTypes', () => {
        it('should getMaskFromDataTypes', () => {

            expect(DataTypeUtils.getMaskFromDataTypes([DataType.Number])).toBe(DataTypeMask.Number);
            expect(DataTypeUtils.getMaskFromDataTypes([DataType.String])).toBe(DataTypeMask.String);
            expect(DataTypeUtils.getMaskFromDataTypes([DataType.Boolean])).toBe(DataTypeMask.Boolean);
            expect(DataTypeUtils.getMaskFromDataTypes([DataType.Date])).toBe(DataTypeMask.Date);
            expect(DataTypeUtils.getMaskFromDataTypes([DataType.Object])).toBe(DataTypeMask.Object);
            expect(DataTypeUtils.getMaskFromDataTypes([DataType.String, DataType.Number])).toBe(DataTypeMask.String | DataTypeMask.Number);
        });
    });

    describe('dataTypeMatchesMask', () => {
        it('should dataTypeMatchesMask', () => {

            expect(DataTypeUtils.dataTypeMatchesMask(DataType.Number, DataTypeMask.Number)).toBeTruthy();
            expect(DataTypeUtils.dataTypeMatchesMask(DataType.String, DataTypeMask.String)).toBeTruthy();
            expect(DataTypeUtils.dataTypeMatchesMask(DataType.Boolean, DataTypeMask.Boolean)).toBeTruthy();
            expect(DataTypeUtils.dataTypeMatchesMask(DataType.Date, DataTypeMask.Date)).toBeTruthy();
            expect(DataTypeUtils.dataTypeMatchesMask(DataType.Object, DataTypeMask.Object)).toBeTruthy();
        });
    });

    describe('typeofTextFromDataType', () => {
        it('should return defined values for supported data types', () => { // COVERAGE_ONLY
            [DataType.Number, DataType.Boolean, DataType.String, DataType.Object, DataType.Array, DataType.Date]
                .forEach(dt => expect(DataTypeUtils.typeofTextFromDataType(dt)).toBeDefined());
            [DataType.Object, DataType.Array].forEach(dt => expect(DataTypeUtils.defaultValueFromDataType(dt)).toBeDefined());
        });
    });

});
