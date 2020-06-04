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
        row.dataItem = {desc: 'Desc'};

        column = new Column();
        column.binding = 'desc';
        column.dataType = DataType.String;
        value = 'ABC';

        expect(subject.transform(value, column, row)).toBe('ABC');

        // TODO: More
    });
});