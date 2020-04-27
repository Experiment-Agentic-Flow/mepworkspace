import { FieldInfo } from '../field/FieldInfo'
import { DataType } from '../field/DataType';

export class TemplateFieldInfo extends FieldInfo {
    templateTableTypeId: string;
    templateTestProperty: string;
    //groupIds: string;
    //deleted: number;

    constructor(fieldName: string, fieldDisplayName: string, dataType: DataType, align: string, width: number, format: string, templateTableTypeId: string, templateTestProperty: string, isReadOnly: boolean = false) {
        super(fieldName, fieldDisplayName, dataType, align, width, format, isReadOnly);
        this.templateTableTypeId = templateTableTypeId;
        this.templateTestProperty = templateTestProperty;
    }
}

