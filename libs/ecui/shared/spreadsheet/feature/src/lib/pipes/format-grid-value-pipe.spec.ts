import { FormatGridValuePipe } from './format-grid-value-pipe';
import { ViewColumn } from '@hcworkspace/ecui/ui-common';
import { ViewRow } from '@hcworkspace/ecui/ui-common'
import { DataType } from '@hcworkspace/ecui/utils-common-model';

describe('FormatGridValuePipe', () => {
    it('transform', () => {
        let value: any;
        let column: ViewColumn;
        let row: ViewRow;

        const subject = new FormatGridValuePipe();
        expect(subject.transform(value, column, row)).toBe('');

        row = new ViewRow();
        row.dataItem = {desc: 'Desc', visible: true, total: 1.23, date: new Date(Date.now())};

        value = '';
        column = new ViewColumn();
        column.dataType = DataType.Object;
        expect(subject.transform(value, column, row)).toBe('');

        value = 'ABC';
        expect(subject.transform(value, makeColumn('desc', DataType.String), row)).toBe('ABC');

        value = true;
        let result = (subject.transform(value, makeColumn('visible', DataType.Boolean), row)).toLowerCase();
        let isTrue = result == "true" ||  result == "yes";        
        expect(isTrue).toBe(true);

        value = 1.23;
        expect(subject.transform(value, makeColumn('total', DataType.Number), row)).toBe('1.23');

        value = new Date(Date.now());
        expect(subject.transform(value, makeColumn('date', DataType.Date), row).length > 0).toBeTruthy();

        // Undef/null
        expect(subject.transform(undefined, makeColumn('desc', DataType.String), row)).toBe('');

        result = (subject.transform(null, makeColumn('visible', DataType.Boolean), row)).toLowerCase();
        let isFalse = result == "false" ||  result == "no";     
        expect(isFalse).toBe(true);
        
        // depending on the default behaviour of number formatting, this could be "0" or ""
        const zeroText = subject.transform(undefined, makeColumn('total', DataType.Number), row);
        const isZero = zeroText === "0" || zeroText === "";
        expect(isZero).toBe(true);
    });

    function makeColumn(binding: string, dataType: DataType) {
        const col =  new ViewColumn();
        col.binding = binding;
        col.dataType = dataType;
        return col;
    }
});
