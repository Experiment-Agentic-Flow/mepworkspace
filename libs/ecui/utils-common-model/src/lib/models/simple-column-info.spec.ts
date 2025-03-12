import { DataType } from '@mescius/wijmo';
import { SimpleColumnInfo } from './simple-column-info';

describe('SimpleColumnInfo', () => {
  it('SimpleColumnInfo - creation', () => {
    let column = new SimpleColumnInfo('name', 'Name', DataType.String);
    expect(column).toBeDefined();

    column = new SimpleColumnInfo('name', 'Name', DataType.String, '', '', 'format', true);
    expect(column).toBeDefined();
  });
});
