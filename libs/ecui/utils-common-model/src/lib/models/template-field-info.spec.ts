import { DataType } from '@mescius/wijmo';
import { FieldInfo } from './field-info';
import { TemplateFieldInfo } from './template-field-info';

describe('TemplateFieldInfo', () => {
  describe('constructor', () => {
    it('TemplateFieldInfo creation', () => {
      // COVERAGE_ONLY
      let fieldInfo = new TemplateFieldInfo(new FieldInfo('name', 'Name', DataType.String), 'id', 'property');
      expect(fieldInfo).toBeDefined();

      fieldInfo = new TemplateFieldInfo(new FieldInfo('name', 'Name', DataType.String), 'id', 'property', true);
      expect(fieldInfo).toBeDefined();
    });
  });
});
