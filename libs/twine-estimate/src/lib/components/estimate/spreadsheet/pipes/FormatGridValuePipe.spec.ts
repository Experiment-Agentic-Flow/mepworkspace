import { FormatGridValuePipe } from './FormatGridValuePipe';
import { Column } from '@grapecity/wijmo.grid'
import { ViewRow } from '../view/ViewRow'
import { DataType } from '../field/DataType'

describe('FormatGridValuePipe', () => {
    it('transform', () => {
        let value: any;
        let column: Column;
        let row: ViewRow;

        let subject = new FormatGridValuePipe();
        expect(subject.transform(value, column, row)).toBe('');

        row = new ViewRow();
        row.dataItem = {desc: 'Desc', visible: true, total: 1.23, date: new Date(Date.now())};

        value = '';
        column = new Column();
        column.dataType = DataType.Object;
        expect(subject.transform(value, column, row)).toBe('');

        value = 'ABC';
        expect(subject.transform(value, makeColumn('desc', DataType.String), row)).toBe('ABC');

        value = true;
        expect(subject.transform(value, makeColumn('visible', DataType.Boolean), row)).toBe('true');

        value = 1.23;
        expect(subject.transform(value, makeColumn('total', DataType.Number), row)).toBe('1.23');

        value = new Date(Date.now());
        expect(subject.transform(value, makeColumn('date', DataType.Date), row).length > 0).toBeTruthy();
        
        // Undef/null
        expect(subject.transform(undefined, makeColumn('desc', DataType.String), row)).toBe('');
        expect(subject.transform(null, makeColumn('visible', DataType.Boolean), row)).toBe('false');
        expect(subject.transform(undefined, makeColumn('total', DataType.Number), row)).toBe('0');
    });

    function makeColumn(binding: string, dataType: DataType) {
        let col =  new Column();
        col.binding = binding;
        col.dataType = dataType;
        return col;
    }
});