import { DataType } from '@mescius/wijmo';
import { SimpleColumnInfo } from './simple-column-info';

describe('SimpleColumnInfo', () => {
  describe('constructor', () => {
    it('should create the column info instance', () => { // COVERAGE_ONLY
      let column = new SimpleColumnInfo('name', 'Name', DataType.String);
      expect(column).toBeDefined();

      column = new SimpleColumnInfo('name', 'Name', DataType.String, '', '', 'format', true);
      expect(column).toBeDefined();
    });
  });
});
