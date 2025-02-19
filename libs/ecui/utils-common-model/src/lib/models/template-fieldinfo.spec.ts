import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { FieldInfo } from './models.model';
import { TemplateFieldInfo } from './models.model';

describe('TemplateFieldInfo', () => {
  it('TemplateFieldInfo creation', () => {
    let fieldInfo = new TemplateFieldInfo(new FieldInfo('name', 'Name', DataType.String), 'id', 'property');
    expect(fieldInfo).toBeDefined();

    fieldInfo = new TemplateFieldInfo(new FieldInfo('name', 'Name', DataType.String), 'id', 'property', true);
    expect(fieldInfo).toBeDefined();
  });
});
