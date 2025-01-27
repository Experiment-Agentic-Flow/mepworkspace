import { DataType } from '@mescius/wijmo';
import { FieldInfo } from './fieldinfo';
import { TemplateFieldInfo } from './template-fieldinfo';

describe('TemplateFieldInfo', () => {
  it('TemplateFieldInfo creation', () => {
    let fieldInfo = new TemplateFieldInfo(new FieldInfo('name', 'Name', DataType.String), 'id', 'property');
    expect(fieldInfo).toBeDefined();

    fieldInfo = new TemplateFieldInfo(new FieldInfo('name', 'Name', DataType.String), 'id', 'property', true);
    expect(fieldInfo).toBeDefined();
  });
});
