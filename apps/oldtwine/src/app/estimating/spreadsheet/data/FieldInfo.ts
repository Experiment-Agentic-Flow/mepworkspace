import { DataType } from 'wijmo/wijmo';
import { Estimate } from './Estimate'
import { EstimateItem } from './EstimateItem'
import { CostItem } from './CostItem'
import { CostType } from './CostType'
import { WbsType } from './WbsType'
import { WbsItem } from './WbsItem'
import { CostCenter } from './CostCenter'
import { Formula } from './Formula'
import { FormulaPass } from './FormulaPass'
import { FormulaVariable } from './FormulaVariable'
import { FormulaVariableChoice } from './FormulaVariableChoice'
import { FormulaVariableValue } from './FormulaVariableValue'
import { UnitOfMeasure } from './UnitOfMeasure'
import { UnitType } from './UnitType'
import { UnitAbbreviation } from './UnitAbbreviation'

import { FieldValueRec } from '../view/ViewUtils'
import { TwineException } from '../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/TwineException'

export enum DataEntryMode {
    None = 0,
    TextInput = 1,
    AutoComplete = 2,
    ComboBox = 3,
    CheckboxComboBox = 4,
}

// minimum info on a field
export interface FieldInfoBase {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
}

// minimum info on a sort
export interface SortInfo {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    descending: boolean;
}

export class FieldsLoader {

    // TODO: the default names for fields need to come from nomenclature - for now they are harcoded
    static templateFieldsEstimateItems: TemplateFieldInfo[] = [

        { fieldDisplayName: "Id", fieldName: "id", dataType: DataType.Number, format: "V4", width: "30", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { fieldDisplayName: "Parent Id", fieldName: "parentItemId", dataType: DataType.Number, format: "V4", width: "30", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { fieldDisplayName: "Formula Id", fieldName: "formulaId", dataType: DataType.Number, format: "V4", width: "30", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },

        { fieldDisplayName: "Takeoff Quantity", fieldName: "takeoffQuantity", dataType: DataType.Number, format: "V4", width: "40", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { fieldDisplayName: "Takeoff Unit", fieldName: "takeoffUnit", dataType: DataType.String, format: "", width: "20", align: "center", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { fieldDisplayName: "Description", fieldName: "description", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { fieldDisplayName: "Item Code", fieldName: "itemCode", dataType: DataType.Number, format: "V4", width: "40", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { fieldDisplayName: "Grand Unit Price", fieldName: "totalUnitPrice", dataType: DataType.Number, format: "C", width: "40", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { fieldDisplayName: "Grand Total", fieldName: "total", dataType: DataType.Number, format: "C", width: "40", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },

        { fieldDisplayName: "{{displayNameConversion}}", fieldName: "costItemsByCode.{{code}}.conversion", dataType: DataType.Number, format: "V3", width: "40", align: "right", templateTableTypeId: CostType.typeId, templateTestProperty: "displayNameConversion", isReadOnly: false, nonEditable: false },
        { fieldDisplayName: "{{displayNameQuantity}}", fieldName: "costItemsByCode.{{code}}.quantity", dataType: DataType.Number, format: "V3", width: "40", align: "right", templateTableTypeId: CostType.typeId, templateTestProperty: "displayNameQuantity", isReadOnly: false, nonEditable: false },
        { fieldDisplayName: "{{displayNameRate}}", fieldName: "costItemsByCode.{{code}}.rate", dataType: DataType.Number, format: "C", width: "40", align: "right", templateTableTypeId: CostType.typeId, templateTestProperty: "displayNameRate", isReadOnly: false, nonEditable: false},
        { fieldDisplayName: "{{displayNameUnitCost}}", fieldName: "costItemsByCode.{{code}}.unitCost", dataType: DataType.Number, format: "C", width: "40", align: "right", templateTableTypeId: CostType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { fieldDisplayName: "{{displayNameTotal}}", fieldName: "costItemsByCode.{{code}}.total", dataType: DataType.Number, format: "C", width: "40", align: "right", templateTableTypeId: CostType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { fieldDisplayName: "{{displayNameUnit}}", fieldName: "costItemsByCode.{{code}}.unit", dataType: DataType.String, format: "", width: "40", align: "center", templateTableTypeId: CostType.typeId, templateTestProperty: "displayNameUnit", isReadOnly: false, nonEditable: false},

        { fieldDisplayName: "{{name}} Id", fieldName: "wbsItemsByCode.{{code}}.id", dataType: DataType.Number, format: "", width: "40", align: "right", templateTableTypeId: WbsType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { fieldDisplayName: "{{name}} Code", fieldName: "wbsItemsByCode.{{code}}.code", dataType: DataType.String, format: "", width: "100", align: "right", templateTableTypeId: WbsType.typeId, templateTestProperty: "wbsItemsHaveCodes", isReadOnly: false, nonEditable: false},
        { fieldDisplayName: "{{name}} Name", fieldName: "wbsItemsByCode.{{code}}.name", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: WbsType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { fieldDisplayName: "{{name}} Quantity", fieldName: "wbsItemsByCode.{{code}}.quantity", dataType: DataType.Number, format: "V4", width: "100", align: "right", templateTableTypeId: WbsType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { fieldDisplayName: "{{name}} Unit", fieldName: "wbsItemsByCode.{{code}}.unit", dataType: DataType.String, format: "", width: "100", align: "center", templateTableTypeId: WbsType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { fieldDisplayName: "{{name}} Unit Price", fieldName: "wbsItemsByCode.{{code}}.unitPrice", dataType: DataType.Number, format: "C", width: "40", align: "right", templateTableTypeId: WbsType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { fieldDisplayName: "{{name}} Total", fieldName: "wbsItemsByCode.{{code}}.total", dataType: DataType.Number, format: "C", width: "40", align: "right", templateTableTypeId: WbsType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
    ];

    static templateFieldsWbsItems: TemplateFieldInfo[] = [

        { "fieldDisplayName": "Id", fieldName: "id", dataType: DataType.Number, format: "N0", width: "40", align: "right", templateTableTypeId: WbsType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { "fieldDisplayName": "Code", fieldName: "code", dataType: DataType.String, format: "", width: "50", align: "left", templateTableTypeId: WbsType.typeId, templateTestProperty: "wbsItemsHaveCodes", isReadOnly: false, nonEditable: false},
        { "fieldDisplayName": "Name", fieldName: "name", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: WbsType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { "fieldDisplayName": "Unit", fieldName: "unit", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: WbsType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { "fieldDisplayName": "Unit Price", fieldName: "unitPrice", dataType: DataType.Number, format: "C", width: "40", align: "right", templateTableTypeId: WbsType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { "fieldDisplayName": "Total", fieldName: "total", dataType: DataType.Number, format: "C", width: "40", align: "right", templateTableTypeId: WbsType.typeId, templateTestProperty: "", isReadOnly: false, nonEditable: false},
    ];

    static templateFieldsWbsTypes: TemplateFieldInfo[]  = [
        {"fieldDisplayName": "Id", fieldName: "id", dataType: DataType.Number, format: "N0", width: "40", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false},
        {"fieldDisplayName": "Code", fieldName: "code", dataType: DataType.String, format: "", width: "50", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false},
        {"fieldDisplayName": "Name", fieldName: "name", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false},
    ];

    static templateFieldsCostTypes: TemplateFieldInfo[]  = [
        { "fieldDisplayName": "Code", fieldName: "code", dataType: DataType.String, format: "", width: "50", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false},
        { "fieldDisplayName": "Name", fieldName: "name", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false},
        ];

    static templateFieldsCostCenters: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Code", fieldName: "code", dataType: DataType.String, format: "", width: "50", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { "fieldDisplayName": "Name", fieldName: "name", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
    ];

    static templateFieldsFormulas: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Name", fieldName: "name", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { "fieldDisplayName": "Unit", fieldName: "unit", dataType: DataType.String, format: "", width: "50", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { "fieldDisplayName": "Definition", fieldName: "definition", dataType: DataType.String, format: "", width: "50", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
    ];

    static templateFieldsFormulaVariables: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Name", fieldName: "name", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { "fieldDisplayName": "Unit", fieldName: "unit", dataType: DataType.String, format: "", width: "50", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { "fieldDisplayName": "Default Value", fieldName: "defaultValue", dataType: DataType.Number, format: "V4", width: "50", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { "fieldDisplayName": "Minimum", fieldName: "minimum", dataType: DataType.Number, format: "V4", width: "50", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { "fieldDisplayName": "Maximum", fieldName: "maximum", dataType: DataType.Number, format: "V4", width: "50", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { "fieldDisplayName": "Order", fieldName: "order", dataType: DataType.Number, format: "V4", width: "50", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
    ];

    static templateFieldsFormulaVariableChoices: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Name", fieldName: "name", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { "fieldDisplayName": "Code", fieldName: "code", dataType: DataType.Number, format: "", width: "50", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        //TOD: add order { "fieldDisplayName": "Order", fieldName: "order", dataType: DataType.Number, format: "V4", width: "50", align: "right", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
    ];

    static templateFieldsUnitOfMeasures: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Name", fieldName: "name", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
        { "fieldDisplayName": "Definition", fieldName: "definition", dataType: DataType.Number, format: "", width: "50", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
    ];

    static templateFieldsUnitTypes: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Abbreviation", fieldName: "abbreviation", dataType: DataType.String, format: "", width: "100", align: "left", templateTableTypeId: "", templateTestProperty: "", isReadOnly: false, nonEditable: false },
    ];

    static getDefaultTemplateFields(typeId: string): Array<TemplateFieldInfo> {
        let fields = new Array<TemplateFieldInfo>();

        let templateFields: any[] = [];

        if (typeId == EstimateItem.typeId)
            templateFields = this.templateFieldsEstimateItems;
        else if (typeId == WbsItem.typeId)
            templateFields = this.templateFieldsWbsItems;
        else if (typeId == WbsType.typeId)
            templateFields = this.templateFieldsWbsTypes;
        else if (typeId == CostType.typeId)
            templateFields = this.templateFieldsCostTypes;
        else if (typeId == CostCenter.typeId)
            templateFields = this.templateFieldsCostCenters;
        else if (typeId == Formula.typeId)
            templateFields = this.templateFieldsFormulas;
        else if (typeId == FormulaVariable.typeId)
            templateFields = this.templateFieldsFormulaVariables;
        else if (typeId == FormulaVariableChoice.typeId)
            templateFields = this.templateFieldsFormulaVariableChoices;
        else if (typeId == UnitOfMeasure.typeId)
            templateFields = this.templateFieldsUnitOfMeasures;
        else if (typeId == UnitType.typeId)
            templateFields = this.templateFieldsUnitTypes;

        for (let ix = 0; ix < templateFields.length; ix++) {
            let templateField = templateFields[ix];
            let field = new TemplateFieldInfo(templateField.fieldName, templateField.fieldDisplayName, templateField.dataType, templateField.align, templateField.width, templateField.format, templateField.templateTableTypeId, templateField.templateTestProperty);

            fields.push(field);
        }

        return fields;
    }

    // Build an array of fieldinfos that represent all available estimateItem fieldInfos for this estimate.  This means
    // we will iterate through all the WbsTypes and all the CostTypes and expand out from the templates.  So there will be a 
    // template for the WsbItem "name" field.  We will generate fields called Minor Section Name, Major Section Name, Division Name, 
    // Location Name, etc. based on the fact that there is a Minor Section WBS and a Major Section WBS, etc. associated with this estimate.
    static getEstimateItemFieldInfos(estimate?: Estimate): FieldInfo[] {
        let fields: FieldInfo[] = [];
        let ifields = estimate ? estimate.estimateFieldInfoTemplates.get(EstimateItem.typeId) : FieldsLoader.getDefaultTemplateFields(EstimateItem.typeId);
        let costTypes = estimate ? estimate.costTypes.getAll() : [];
        let wbsTypes = estimate ? estimate.wbsTypes.getAll() : [];

        if (ifields == undefined)
            return fields

        for (let ifield of ifields) {

            //if (ifield.tableType != EstRecType.EstItem)
            //    continue;

            if (!ifield.templateTableTypeId) {
                let field = new FieldInfo(ifield.fieldName, ifield.fieldDisplayName, ifield.dataType, ifield.align, ifield.width, ifield.format);
                fields.push(field);
            } else if (estimate) {
                let records: FieldValueRec[] | null = null;
                if (ifield.templateTableTypeId == CostType.typeId) {
                    records = costTypes;
                } else if (ifield.templateTableTypeId == WbsType.typeId) {
                    records = wbsTypes;
                }

                if (records) {
                    for (let record of records) {
                        let addField = true;
                        if (ifield.templateTestProperty) {
                            addField = record[ifield.templateTestProperty];
                        }

                        if (addField) {
                            let fieldDisplayName = estimate.resolveFieldNameCurlyKeys(record, ifield.fieldDisplayName, DataType.String);
                            if (fieldDisplayName != "") {
                                let fieldName = estimate.resolveFieldNameCurlyKeys(record, ifield.fieldName, DataType.String);
                                let field = new FieldInfo(fieldName.toString(), fieldDisplayName.toString(), ifield.dataType, ifield.align, ifield.width, ifield.format);
                                fields.push(field);
                            }
                        }
                    }
                }
            }
        }

        return fields;
    }

    // Build an array of fieldinfos that represent all available WbsItem fieldInfos for this estimate and wbsType.  Based on the
    // WbsType, certain fields may or may not be included.  For example, if this is the kind of WBS without a code (e.g. Location or Material Class)
    // then no "Code" field will be generated
    static getWbsItemFieldInfos(estimate?: Estimate, wbsTypeCode?: string): Array<FieldInfo> {
        let fields: FieldInfo[] = [];
        let ifields = estimate ? estimate.estimateFieldInfoTemplates.get(WbsItem.typeId) : FieldsLoader.getDefaultTemplateFields(WbsItem.typeId);

        if (ifields == undefined)
            return fields;

        for (let ifield of ifields) {
            //if (ifield.tableType !== EstRecType.WbsItem)
            //    continue;

            try {
                if (!ifield.templateTableTypeId) {
                    let field = new FieldInfo(ifield.fieldName,
                        ifield.fieldDisplayName,
                        ifield.dataType,
                        ifield.align,
                        ifield.width,
                        ifield.format);
                    fields.push(field);
                } else if (estimate) {
                    let records: FieldValueRec[] = [];
                    if (ifield.templateTableTypeId == WbsType.typeId && wbsTypeCode) {
                        let wbsType = estimate.getWbsTypeByCode(wbsTypeCode);
                        if (wbsType)
                            records.push(wbsType);
                    }

                    if (records) {
                        for (let record of records) {
                            let addField = true;
                            if (ifield.templateTestProperty) {
                                addField = record[ifield.templateTestProperty];
                            }

                            if (addField) {
                                let fieldDisplayName = estimate.resolveFieldNameCurlyKeys(record,
                                    ifield.fieldDisplayName,
                                    DataType.String);
                                let fieldName =
                                    estimate.resolveFieldNameCurlyKeys(record, ifield.fieldName, DataType.String);
                                let field = new FieldInfo(fieldName.toString(),
                                    fieldDisplayName.toString(),
                                    ifield.dataType,
                                    ifield.align,
                                    ifield.width,
                                    ifield.format);
                                fields.push(field);
                            }
                        }
                    }
                }
            } catch (ex) {
                TwineException.logException(ex);
            }

        }

        return fields;
    }

    static getWbsTypeFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(WbsType.typeId) : FieldsLoader.getDefaultTemplateFields(WbsType.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getCostTypeFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(CostType.typeId) : FieldsLoader.getDefaultTemplateFields(CostType.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getCostCenterFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(CostCenter.typeId) : FieldsLoader.getDefaultTemplateFields(CostCenter.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getFormulaFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(Formula.typeId) : FieldsLoader.getDefaultTemplateFields(Formula.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getFormulaVariableFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(FormulaVariable.typeId) : FieldsLoader.getDefaultTemplateFields(FormulaVariable.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getFormulaVariableChoiceFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(FormulaVariableChoice.typeId) : FieldsLoader.getDefaultTemplateFields(FormulaVariableChoice.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getCostItemFieldInfos(estimate?: Estimate, costType?: CostType): Array<FieldInfo> {
        let fields: FieldInfo[] = [];
        // TODO: cpomplete

        return fields;
    }

    static getUnitOfMeasureFieldInfos(): Array<FieldInfo> {
        let templates = FieldsLoader.getDefaultTemplateFields(UnitOfMeasure.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getUnitTypeFieldInfos(): Array<FieldInfo> {
        let templates = FieldsLoader.getDefaultTemplateFields(UnitType.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getFieldInfosFromTemplate(templatefields: Array<TemplateFieldInfo> | undefined): Array<FieldInfo> {
        let fields: FieldInfo[] = [];

        if (templatefields == undefined)
            return fields;

        for (let templatefield of templatefields) {
            if (!templatefield.templateTableTypeId) {
                let field = new FieldInfo(templatefield.fieldName,
                    templatefield.fieldDisplayName,
                    templatefield.dataType,
                    templatefield.align,
                    templatefield.width,
                    templatefield.format);
                fields.push(field);
            }
        }

        return fields;
    }
}

// FieldInfo is like WinEst FieldInfo + SpreadCol

export enum FieldTypeFlags{
    //SortOrderDefaultInverse = 0x00000001,
    None = 0x00000000
}

export class FieldInfo implements FieldInfoBase {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    align: string;
    width: string;
    format: string;
    isReadOnly: boolean;
    nonEditable: boolean;

    constructor(fieldName: string, fieldDisplayName: string, dataType: DataType, align: string | number, width: string, format: string, isReadOnly: boolean = false) {
        this.fieldName = fieldName;
        this.fieldDisplayName = fieldDisplayName;
        this.dataType = dataType;
        if (typeof align == "string") {
            this.align = align;
        } else {
            this.align = "center";
            if (align !== 0)
                this.align = align < 0 ? "left" : "right";
        }

        this.width = width;
        this.format = format;
        this.isReadOnly = isReadOnly;
        this.nonEditable = false;
        //this.locked = false;
    }
}

export class TemplateFieldInfo extends FieldInfo {
    templateTableTypeId: string;
    templateTestProperty: string;
    //groupIds: string;
    //deleted: number;

    constructor(fieldName: string, fieldDisplayName: string, dataType: DataType, align: string | number, width: string, format: string, templateTableTypeId: string, templateTestProperty: string, isReadOnly: boolean = false) {
        super(fieldName, fieldDisplayName, dataType, align, width, format, isReadOnly);
        this.templateTableTypeId = templateTableTypeId;
        this.templateTestProperty = templateTestProperty;
    }
}


export class FieldUtils {

    // so that we don't constantly have to split object paths into string arrays, cache them here
    private static objectPathMap = new Map<string, (string | number)[]>();

    static getObjectPathAsPartArray(fieldName: string): (string | number)[] {
        let parts = FieldUtils.objectPathMap.get(fieldName);
        if (parts == undefined) {
            if (fieldName.indexOf("[") > 0) {
                fieldName = fieldName.replace("[", ".");
                fieldName = fieldName.replace("]", "");
            }
            parts = fieldName.split(".");
            for (let ix = 0; ix < parts.length; ++ix) {
                let part = parts[ix] as string;
                if (part[0] >= "0" && part[0] <= "9") {
                    let index = parseInt(part);
                    if (!isNaN(index)) {
                        parts[ix] = index;
                    }
                }
            }

            FieldUtils.objectPathMap.set(fieldName, parts);
        }

        // TS or Resharper having trouble here, we will cast to quite it. 
        return parts as (string | number)[];
    }

    static getValueFromPropertyPath(dataItem: Object, fieldName: string): Object | undefined {
        if (dataItem == undefined)
            return undefined;

        let havePath = fieldName.indexOf(".") > 0;
        if (! havePath)
            havePath = fieldName.indexOf("[") > 0;

        if (havePath) {
            const parts = FieldUtils.getObjectPathAsPartArray(fieldName);
            let obj = dataItem;

            for (let ix = 0; ix < parts.length; ++ix) {
                const part = parts[ix];
                if (obj == undefined || obj[part] == undefined)// || !obj.hasOwnProperty(part))
                    return undefined;

                obj = obj[part];
            }

            return obj;
        }

        return dataItem[fieldName];
    }

    // returns the object that had the property set (normally dataItem, may be a descendant property of dataItem)
    static setValueFromPropertyPath(dataItem: object, fieldName: string, value: any, createPath: boolean = true): any {
        if (dataItem == undefined)
            return undefined;

        let havePath = fieldName.indexOf(".") > 0;
        if (!havePath)
            havePath = fieldName.indexOf("[") > 0;

        if (havePath) {
            const parts = FieldUtils.getObjectPathAsPartArray(fieldName);
            let obj = dataItem;
            let part: string | number = "";

            for (let ix = 0; ix < parts.length; ++ix) {
                part = parts[ix];
                if (obj == undefined || obj[part] == undefined) {// || !obj.hasOwnProperty(part.toString())) {
                    if (!createPath || !obj)
                        return undefined;

                    if (ix < parts.length - 1)
                        obj[part] = {};
                }

                if (ix === parts.length - 1)
                    break;

                obj = obj[part];
            }

            obj[part] = value;
            return obj;
        }

        dataItem[fieldName] = value;
        return dataItem;
    }

    // returns the object that had the property set (normally dataItem, may be a descendant property of dataItem)
    static resolveRecordAndPropertyPath(dataItem: object, fieldName: string): { record: any, fieldName: string } | undefined {
        if (dataItem == undefined)
            return undefined;

        let havePath = fieldName.indexOf(".") > 0;
        if (!havePath)
            havePath = fieldName.indexOf("[") > 0;

        if (havePath) {
            const parts = FieldUtils.getObjectPathAsPartArray(fieldName);
            let obj = dataItem;
            let part: string | number = "";

            for (let ix = 0; ix < parts.length; ++ix) {
                part = parts[ix];
                if (obj == undefined)
                    return undefined;

                if (obj[part] == undefined) {//!obj.hasOwnProperty(part.toString())) {

                    if (ix < parts.length - 1)
                        obj[part] = {};
                }
               
                if (ix === parts.length - 1)
                    break;

                obj = obj[part];
            }

            return { record: obj, fieldName: part.toString() };
        }

        return { record: dataItem, fieldName: fieldName };
    }


    static getFieldNameAsCurlyKey(fieldName: string): string {

        return "{{" + fieldName + "}}";
    }

    static getFieldDisplayName(fields: FieldInfoBase[], fieldName: string): string {
        let displayName = fieldName; // fallback position is to just use the field name, not ideal but better than blank
        if (fields) {
            let fieldInfo = fields.find((f) => f.fieldName == fieldName);
            if (fieldInfo)
                displayName = fieldInfo.fieldDisplayName;
        }

        return displayName;
    }

}
