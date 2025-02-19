import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { SimpleColumnInfo } from './models.model';

describe('SimpleColumnInfo', () => {
  it('SimpleColumnInfo - creation', () => {
    let column = new SimpleColumnInfo('name', 'Name', DataType.String);
    expect(column).toBeDefined();

    column = new SimpleColumnInfo('name', 'Name', DataType.String, '', '', 'format', true);
    expect(column).toBeDefined();
  });
});
