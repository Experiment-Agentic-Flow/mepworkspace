import { DataType } from '../field/DataType';
import { FieldInfo, FieldValueRec, FieldValueGetter } from '../field/FieldInfo'
import { FieldUtils } from '../field/FieldUtils'
import { FieldPath } from '../field/FieldPath'
import { ViewUtils } from '../view/ViewUtils'
import { TemplateFieldInfo } from '../field/TemplateFieldInfo';
import { EstimateFieldInfoTemplates } from './EstimateFieldInfoTemplates';
import { TwineException } from '../services/TwineException'
import { TypeId } from './TypeId'
import { TranslocoService } from '@ngneat/transloco';
import { WbsTypeLike } from './WbsLike';


export class EstimateFieldsLoader {

    // Callers, incl. mocks, set it up
    static translation:TranslocoService;

    // static getDefaultTemplateFields(typeId: string): Array<TemplateFieldInfo> {
    //     let fields = new Array<TemplateFieldInfo>();
    //     let templateFields: any[] = [];

    //     if (typeId == TypeId.EstimateItem)
    //         templateFields = EstimateFieldInfoTemplates.buildTemplateFieldsEstimateItems(EstimateFieldsLoader.translation);
    //     else if (typeId == TypeId.WbsItem)
    //         templateFields = EstimateFieldInfoTemplates.templateFieldsWbsItems;
    //     else if (typeId == TypeId.WbsType)
    //         templateFields = EstimateFieldInfoTemplates.templateFieldsWbsTypes;
    //     else if (typeId == TypeId.CostType)
    //         templateFields = EstimateFieldInfoTemplates.templateFieldsCostTypes;
    //     /*
    // else if (typeId == CostCenter.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsCostCenters;
    // else if (typeId == Formula.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsFormulas;
    // else if (typeId == FormulaVariable.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsFormulaVariables;
    // else if (typeId == FormulaVariableChoice.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsFormulaVariableChoices;
    // else if (typeId == UnitOfMeasure.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsUnitOfMeasures;
    // else if (typeId == UnitType.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsUnitTypes;
    //     */
    //     for (let ix = 0; ix < templateFields.length; ix++) {
    //         let templateField = templateFields[ix];
    //         let field = new TemplateFieldInfo(templateField.fieldName, templateField.fieldDisplayName, templateField.dataType, templateField.align, templateField.width, templateField.format, templateField.templateTableTypeId, templateField.templateTestProperty);

    //         fields.push(field);
    //     }

    //     return fields;
    // }
    /*
    getFieldInfos(typeId: string, data?: object): FieldInfo[] {

        if (typeId == EstimateItem.typeId)
            return EstimateFieldsLoader.getEstimateItemFieldInfos(data as Estimate);
        else if (typeId == WbsItem.typeId)
            return [];
        else if (typeId == WbsType.typeId)
            return [];
        else if (typeId == CostType.typeId)
            return [];
        else if (typeId == CostCenter.typeId)
            return [];
        else if (typeId == Formula.typeId)
            return [];
        else if (typeId == FormulaVariable.typeId)
            return [];
        else if (typeId == FormulaVariableChoice.typeId)
            return [];
        else if (typeId == UnitOfMeasure.typeId)
            return [];
        else if (typeId == UnitType.typeId)
            return [];

        return [];
    }
    */
    // Build an array of fieldinfos that represent all available estimateItem fieldInfos for this estimate.  This means
    // we will iterate through all the WbsTypes and all the CostTypes and expand out from the templates.  So there will be a 
    // template for the WsbItem "name" field.  We will generate fields called Minor Section Name, Major Section Name, Division Name, 
    // Location Name, etc. based on the fact that there is a Minor Section WBS and a Major Section WBS, etc. associated with this estimate.
    static getEstimateItemFieldInfos(translocoService: TranslocoService, templates: TemplateFieldInfo[], costTypes?: object[], wbsTypes?: WbsTypeLike[]): FieldInfo[] {
        let fieldInfos: FieldInfo[] = [];
        let ifields = templates;

        if (ifields == undefined)
            return fieldInfos;

        for (let ifield of ifields) {


            if (!ifield.templateTableTypeId) {
                let fieldInfo = new FieldInfo(ifield.fieldInfo.fieldName, ifield.fieldInfo.fieldDisplayName, ifield.fieldInfo.dataType);
                Object.assign(fieldInfo, ifield.fieldInfo);
                let fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(translocoService, ifield.fieldInfo.fieldName);
                if (fieldDisplayName)
                    fieldInfo.fieldDisplayName = fieldDisplayName;
                fieldInfos.push(fieldInfo);
            } else if (costTypes || wbsTypes) {
                let records: object[] | undefined = undefined;
                let valueGetter: FieldValueGetter = { getFieldValue: (rec: object, fieldName: string) => { return FieldPath.getValueFromPropertyPath(rec, fieldName); } };
                if (ifield.templateTableTypeId == TypeId.CostType) {
                    records = costTypes;
                    valueGetter = { getFieldValue: (rec: FieldValueRec, fieldName: string) => { return FieldPath.getValueFromPropertyPath(rec, fieldName); } };
                } else if (ifield.templateTableTypeId == TypeId.WbsType) {
                    records = wbsTypes.filter(wt => wt.isOnline);
                    valueGetter = { getFieldValue: (rec: FieldValueRec, fieldName: string) => { return FieldPath.getValueFromPropertyPath(rec, fieldName); } };
                }

                if (records) {
                    for (let record of records) {
                        let addField = true;
                        if (ifield.templateTestProperty) {
                            addField = record[ifield.templateTestProperty];
                        }

                        if (addField) {
                            let fieldInfo = new FieldInfo(ifield.fieldInfo.fieldName, ifield.fieldInfo.fieldDisplayName, ifield.fieldInfo.dataType);
                            Object.assign(fieldInfo, ifield.fieldInfo);
                            let fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(translocoService, ifield.fieldInfo.fieldName);
                            if (fieldDisplayName)
                                fieldInfo.fieldDisplayName = fieldDisplayName;

                            fieldDisplayName = FieldUtils.resolveFieldNameCurlyKeys(record, valueGetter, fieldInfo.fieldDisplayName, DataType.String).toString();
                            if (fieldDisplayName != "") {
                                let fieldName = FieldUtils.resolveFieldNameCurlyKeys(record, valueGetter, fieldInfo.fieldName, DataType.String).toString();
                                fieldInfo.fieldName = fieldName;
                                fieldInfo.fieldDisplayName = fieldDisplayName;

                                if (fieldInfo.fieldName.startsWith("costItemsByCode") && fieldInfo.fieldName.endsWith("isCostItemPopulated")) {
                                    let iconName = record["iconName"];
                                    if (iconName) {
                                        fieldInfo.iconValueMap = [{ value: true, iconName: iconName }];
                                    }
                                }

                                fieldInfos.push(fieldInfo);
                            }
                        }
                    }
                }
            }
        }

        return fieldInfos;
    }

    // Build an array of fieldinfos that represent all available WbsItem fieldInfos for this estimate and wbsType.  Based on the
    // WbsType, certain fields may or may not be included.  For example, if this is the kind of WBS without a code (e.g. Location or Material Class)
    // then no "Code" field will be generated
    static getWbsItemFieldInfos(templates: TemplateFieldInfo[], wbsTypeGetter?: (code: string) => object, wbsTypeCode?: string): Array<FieldInfo> {
        let fields: FieldInfo[] = [];
        let ifields = templates;//Opt ? templatesOpt : EstimateFieldsLoader.getDefaultTemplateFields(TypeId.WbsItem);
        //let ifields = estimate ? estimate.estimateFieldInfoTemplates.get(WbsItem.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(WbsItem.typeId);
        let valueGetter: FieldValueGetter = { getFieldValue: (rec: FieldValueRec, fieldName: string) => { return rec.getFieldValue(fieldName); } };

        if (ifields == undefined)
            return fields;

        for (let ifield of ifields) {
            //if (ifield.tableType !== EstRecType.WbsItem)
            //    continue;

            try {
                if (!ifield.templateTableTypeId) {
                    let fieldInfo = new FieldInfo(ifield.fieldInfo.fieldName,
                        ifield.fieldInfo.fieldDisplayName,
                        ifield.fieldInfo.dataType);
                    Object.assign(fieldInfo, ifield.fieldInfo);
                    fields.push(fieldInfo);
                } else if (true) {
                    let records: object[] = [];
                    if (ifield.templateTableTypeId == TypeId.WbsType && wbsTypeCode && wbsTypeGetter) {
                        let wbsType = wbsTypeGetter(wbsTypeCode);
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
                                let fieldInfo = new FieldInfo(ifield.fieldInfo.fieldName, ifield.fieldInfo.fieldDisplayName, ifield.fieldInfo.dataType);
                                Object.assign(fieldInfo, ifield.fieldInfo);                                       
                                let fieldDisplayName = FieldUtils.resolveFieldNameCurlyKeys(record, valueGetter,
                                    ifield.fieldInfo.fieldDisplayName,
                                    DataType.String).toString();
                                let fieldName =
                                    FieldUtils.resolveFieldNameCurlyKeys(record, valueGetter, ifield.fieldInfo.fieldName, DataType.String).toString();
                         
                                fieldInfo.fieldName = fieldName;
                                fieldInfo.fieldDisplayName = fieldDisplayName;
                                fields.push(fieldInfo);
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

    // static getWbsTypeFieldInfos(templatesOpt?: TemplateFieldInfo[]): Array<FieldInfo> {
    //     let templates = templatesOpt ? templatesOpt : EstimateFieldsLoader.getDefaultTemplateFields(TypeId.WbsType);
    //     return this.getFieldInfosFromTemplate(templates);
    // }

    // static getCostTypeFieldInfos(templatesOpt?: TemplateFieldInfo[]): Array<FieldInfo> {
    //     let templates = templatesOpt ? templatesOpt : EstimateFieldsLoader.getDefaultTemplateFields(TypeId.CostType);
    //     return this.getFieldInfosFromTemplate(templates);
    // }
    /*
    static getCostCenterFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(CostCenter.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(CostCenter.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getFormulaFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(Formula.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(Formula.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getFormulaVariableFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(FormulaVariable.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(FormulaVariable.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getFormulaVariableChoiceFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(FormulaVariableChoice.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(FormulaVariableChoice.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }
    
    static getCostItemFieldInfos(estimate?: Estimate, costType?: CostType): Array<FieldInfo> {
        let fields: FieldInfo[] = [];
        // TODO: cpomplete

        return fields;
    }

static getUnitOfMeasureFieldInfos(): Array<FieldInfo> {
        let templates = EstimateFieldsLoader.getDefaultTemplateFields(UnitOfMeasure.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getUnitTypeFieldInfos(): Array<FieldInfo> {
        let templates = EstimateFieldsLoader.getDefaultTemplateFields(UnitType.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }
    */

    static getFieldInfosFromTemplate(templatefields: Array<TemplateFieldInfo> | undefined): Array<FieldInfo> {
        let fields: FieldInfo[] = [];

        if (templatefields == undefined)
            return fields;

        for (let templatefield of templatefields) {
            if (!templatefield.templateTableTypeId) {
                let field = new FieldInfo(templatefield.fieldInfo.fieldName,
                    templatefield.fieldInfo.fieldDisplayName,
                    templatefield.fieldInfo.dataType,
                    templatefield.fieldInfo.align,
                    templatefield.fieldInfo.width,
                    templatefield.fieldInfo.format);
                fields.push(field);
            }
        }

        return fields;
    }
}

