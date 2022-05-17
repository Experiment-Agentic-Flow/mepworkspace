import { FieldInfo } from './fieldinfo';

export class TemplateFieldInfo  {
    templateTableTypeId: string;
    templateTestProperty: (string) | ((item: object) => boolean);

    fieldInfo: FieldInfo;
    //groupIds: string;
    //deleted: number;

    constructor(fieldInfo: FieldInfo, templateTableTypeId: string, templateTestProperty: (string) | ((item: object) => boolean), isReadOnly: boolean = false) {
        this.fieldInfo = fieldInfo;
        this.templateTableTypeId = templateTableTypeId;
        this.templateTestProperty = templateTestProperty;
    }
}

