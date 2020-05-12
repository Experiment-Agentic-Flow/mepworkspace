import { DataType } from '../field/DataType';
import { FieldInfo, FieldValueRec, FieldValueGetter } from '../field/FieldInfo'
import { FieldUtils } from '../field/FieldUtils'
import { FieldPath } from '../field/FieldPath'
import { ViewUtils } from '../view/ViewUtils'
import { TemplateFieldInfo } from '../field/TemplateFieldInfo';
import { EstimateFieldInfoTemplates } from './EstimateFieldInfoTemplates';
import { TwineException } from '../services/TwineException'
import { TypeId } from './TypeId'
import { DisplayCategory } from "../util/displaycategory";
import { TranslocoService } from '@ngneat/transloco';

export class EstimateFieldsLoader {

    static getDefaultTemplateFields(typeId: string): Array<TemplateFieldInfo> {
        let fields = new Array<TemplateFieldInfo>();

        let templateFields: any[] = [];

        if (typeId == TypeId.EstimateItem)
            templateFields = EstimateFieldInfoTemplates.templateFieldsEstimateItems;
        else if (typeId == TypeId.WbsItem)
            templateFields = EstimateFieldInfoTemplates.templateFieldsWbsItems;
        else if (typeId == TypeId.WbsType)
            templateFields = EstimateFieldInfoTemplates.templateFieldsWbsTypes;
        else if (typeId == TypeId.CostType)
            templateFields = EstimateFieldInfoTemplates.templateFieldsCostTypes;
        /*
    else if (typeId == CostCenter.typeId)
        templateFields = EstimateFieldInfoTemplates.templateFieldsCostCenters;
    else if (typeId == Formula.typeId)
        templateFields = EstimateFieldInfoTemplates.templateFieldsFormulas;
    else if (typeId == FormulaVariable.typeId)
        templateFields = EstimateFieldInfoTemplates.templateFieldsFormulaVariables;
    else if (typeId == FormulaVariableChoice.typeId)
        templateFields = EstimateFieldInfoTemplates.templateFieldsFormulaVariableChoices;
    else if (typeId == UnitOfMeasure.typeId)
        templateFields = EstimateFieldInfoTemplates.templateFieldsUnitOfMeasures;
    else if (typeId == UnitType.typeId)
        templateFields = EstimateFieldInfoTemplates.templateFieldsUnitTypes;
        */
        for (let ix = 0; ix < templateFields.length; ix++) {
            let templateField = templateFields[ix];
            let field = new TemplateFieldInfo(templateField.fieldName, templateField.fieldDisplayName, templateField.dataType, templateField.align, templateField.width, templateField.format, templateField.templateTableTypeId, templateField.templateTestProperty);

            fields.push(field);
        }

        return fields;
    }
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
    static getEstimateItemFieldInfos(templates?: TemplateFieldInfo[], costTypes?: object[], wbsTypes?: object[]): FieldInfo[] {
        let fields: FieldInfo[] = [];
        let ifields = templates ? templates : EstimateFieldsLoader.getDefaultTemplateFields(TypeId.EstimateItem);
        //let ifields = estimate ? estimate.estimateFieldInfoTemplates.get(EstimateItem.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(EstimateItem.typeId);
        //let costTypes = estimate ? estimate.costTypes.getAll() : [];
        //let wbsTypes = estimate ? estimate.wbsTypes.getAll() : [];

        if (ifields == undefined)
            return fields

        for (let ifield of ifields) {

            //if (ifield.tableType != EstRecType.EstItem)
            //    continue;

            if (!ifield.templateTableTypeId) {
                let field = new FieldInfo(ifield.fieldName, ifield.fieldDisplayName, ifield.dataType, ifield.align, ifield.width, ifield.format);
                fields.push(field);
            } else if (costTypes || wbsTypes) {
                let records: object[] | undefined = undefined;
                let valueGetter: FieldValueGetter = { getFieldValue: (rec: object, fieldName: string) => { return FieldPath.getValueFromPropertyPath(rec, fieldName); } };
                if (ifield.templateTableTypeId == TypeId.CostType) {
                    records = costTypes;
                    valueGetter = { getFieldValue: (rec: FieldValueRec, fieldName: string) => { return FieldPath.getValueFromPropertyPath(rec, fieldName); } };
                } else if (ifield.templateTableTypeId == TypeId.WbsType) {
                    records = wbsTypes;
                    valueGetter = { getFieldValue: (rec: FieldValueRec, fieldName: string) => { return FieldPath.getValueFromPropertyPath(rec, fieldName); } };
                }

                if (records) {
                    for (let record of records) {
                        let addField = true;
                        if (ifield.templateTestProperty) {
                            addField = record[ifield.templateTestProperty];
                        }

                        if (addField) {
                            let fieldDisplayName = FieldUtils.resolveFieldNameCurlyKeys(record, valueGetter, ifield.fieldDisplayName, DataType.String);
                            if (fieldDisplayName != "") {
                                let fieldName = FieldUtils.resolveFieldNameCurlyKeys(record, valueGetter, ifield.fieldName, DataType.String);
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
    static getWbsItemFieldInfos(templatesOpt?: TemplateFieldInfo[], wbsTypeGetter?: (code: string) => object, wbsTypeCode?: string): Array<FieldInfo> {
        let fields: FieldInfo[] = [];
        let ifields = templatesOpt ? templatesOpt : EstimateFieldsLoader.getDefaultTemplateFields(TypeId.WbsItem);
        //let ifields = estimate ? estimate.estimateFieldInfoTemplates.get(WbsItem.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(WbsItem.typeId);
        let valueGetter: FieldValueGetter = { getFieldValue: (rec: FieldValueRec, fieldName: string) => { return rec.getFieldValue(fieldName); } };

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
                                let fieldDisplayName = FieldUtils.resolveFieldNameCurlyKeys(record, valueGetter,
                                    ifield.fieldDisplayName,
                                    DataType.String);
                                let fieldName =
                                    FieldUtils.resolveFieldNameCurlyKeys(record, valueGetter, ifield.fieldName, DataType.String);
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

    static getWbsTypeFieldInfos(templatesOpt?: TemplateFieldInfo[]): Array<FieldInfo> {
        let templates = templatesOpt ? templatesOpt : EstimateFieldsLoader.getDefaultTemplateFields(TypeId.WbsType);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getCostTypeFieldInfos(templatesOpt?: TemplateFieldInfo[]): Array<FieldInfo> {
        let templates = templatesOpt ? templatesOpt : EstimateFieldsLoader.getDefaultTemplateFields(TypeId.CostType);
        return this.getFieldInfosFromTemplate(templates);
    }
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



    public static categorizeEstimateItemColumns(fields: FieldInfo[], costTypes: { code: string, name: string, iconName: string }[]): DisplayCategory[] {
        const frequentLabel = "Frequent Fields"; // TODO: localize
        const frequentIcon = "ticons ticons-favorite"; 
        const wbsLabel = "Work Breakdown Structures"; // TODO: localize
        let displayCategories: DisplayCategory[] = [];
        let category: DisplayCategory;
        let match: string;
        let members: FieldInfo[];
    

        // the item-level  fields, like takeoffQuantity, description, etc.
        members = fields.filter(f => FieldPath.getObjectPathLength(f.fieldName) == 1 && !(f.fieldName == "id" || f.fieldName.endsWith("Id")));
        category = new DisplayCategory("", "", members);
        displayCategories.push(category);
    
        // this is just a future plan
      /*
        let frequentFieldNames = ["description", "takeoffQuantity"];// TODO: get these from settings someday
        members = fields.filter(f => frequentFieldNames.indexOf(f.fieldName) >= 0);
        category = new DisplayCategory(frequentLabel, frequentIcon, members);
        displayCategories.push(category);
      */
      
        // all the wbs name and code fields
        match = FieldPath.makeObjectPath("wbsItemsByCode", "");
        members = fields.filter(f => f.fieldName.startsWith(match) && (f.fieldName.endsWith(".name") || f.fieldName.endsWith(".code")));
        category = new DisplayCategory(wbsLabel, 'ticons ticons-wbs_type', members);
        displayCategories.push(category);


        // teh cost type fields, one secion per type
        costTypes.forEach(ct => {
            match = FieldPath.makeObjectPath("costItemsByCode", ct.code, "");
            members = fields.filter(f => f.fieldName.startsWith(match) && f.fieldName.indexOf("isCostItemPopulated") < 0);
            category = new DisplayCategory(ct.name, "ticons ticons-" + ct.iconName, members);

            displayCategories.push(category);
        });

        displayCategories.forEach(dc => {
            dc.memberNameProperty = FieldPath.nameof<FieldInfo>("fieldDisplayName");
            dc.memberKeyProperty = FieldPath.nameof<FieldInfo>("fieldName");
        });

        return displayCategories;
    }

}

