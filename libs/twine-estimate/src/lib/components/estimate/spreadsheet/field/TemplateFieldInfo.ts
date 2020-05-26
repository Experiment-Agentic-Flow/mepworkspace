import { FieldInfo } from './FieldInfo';
import { FieldPath } from './FieldPath';
import { DataType } from './DataType';

export class TemplateFieldInfo  {
    templateTableTypeId: string;
    templateTestProperty: string;

    fieldInfo: FieldInfo;
    //groupIds: string;
    //deleted: number;

    constructor(fieldInfo: FieldInfo, templateTableTypeId: string, templateTestProperty: string, isReadOnly: boolean = false) {
        this.fieldInfo = fieldInfo;
        this.templateTableTypeId = templateTableTypeId;
        this.templateTestProperty = templateTestProperty;
    }
}

