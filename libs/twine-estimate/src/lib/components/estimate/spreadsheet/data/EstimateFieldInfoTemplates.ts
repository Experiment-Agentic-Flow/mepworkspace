import { DataType } from '../field/DataType';
import { FieldPath } from '../field/FieldPath';
import { TemplateFieldInfo } from '../field/TemplateFieldInfo';
import { DataEntryMode } from '../field/FieldInfo';
import { TypeId } from './TypeId';
import { EstimateItem } from './EstimateItem';
import { WbsItemLike as WbsItem } from './WbsLike';
import { WbsTypeLike as WbsType } from './WbsLike';
import { CostType } from './CostType';
import { CostItem } from './CostItem';
import { CostCenter } from './CostCenter';
import { ItemDto as EstimateItemDto } from '@hcworkspace/twine-persist';
import { WbsDto as WbsItemDto } from '@hcworkspace/twine-persist';
import { WbsTypeDto } from '@hcworkspace/twine-persist';
import { CostTypeDto } from '@hcworkspace/twine-persist';
import { CostCenterDto } from '@hcworkspace/twine-persist';
import { TranslocoService } from '@ngneat/transloco';


// just to deal with a problem that shows up a run-time
// class FieldHelper {
//     static nameof = (name: keyof FieldHelper) => name;
//     public costItemsByCode: object; //TODO: find a better solution
//     public wbsItemsByCode: object;  //TODO: find a better solution
// }

enum DefaultFormat {

    // variable decimals, 0 to 4.  Hide zeros
    takeoffQuantity = "V4:Z-",

    // 2 decimals, show currency symbol. Hide zeros
    total = "C2:Z-",

    // 2 decimals, show currency symbol. Hide zeros
    unitCostRate = "C2:Z-",

    // all other number: variable decimals, 0 to 3.  Hide zeros
    number = "V3:Z-",

}

enum DefaultWidth {
    description = 400,
    itemCode = 120,

    // This is sized also so columns labels with  "Subcontractor" won't clip to "Subcontracto" :)
    number = 110,

    // a little extra room for currency symbol, which might display as $10.50 or 10.50 EUR or whatever
    currency = 120,

    unit = 80,
    wbsCode = 150,
    wbsName = 250,

    id = 250, // for debugging
    icon = 80,
    
    // any field not listed above
    default = 150,
}

export class EstimateFieldInfoTemplates {
    static templateFieldsEstimateItems: TemplateFieldInfo[] = [
        //Passing translation string as Field display name for ticket - MEPTW-1781
        { fieldDisplayName: "Id", fieldName: EstimateItem.nameof("id"), dataType: DataType.Number, /*wordWrap: false, */ format: "", width: DefaultWidth.id, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "Parent Id", fieldName: EstimateItem.nameof("parentItemId"), dataType: DataType.Number, /*wordWrap: false, */ format: "", width: DefaultWidth.id, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false,iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "Formula Id", fieldName: EstimateItem.nameof("formulaId"), dataType: DataType.Number, /*wordWrap: false, */ format: "", width: DefaultWidth.id, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },

        { fieldDisplayName: "Takeoff Order", fieldName: EstimateItem.nameof("order"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: true, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "Takeoff Quantity", fieldName: EstimateItem.nameof("takeoffQuantity"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.takeoffQuantity, width: DefaultWidth.number, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "Takeoff Unit", fieldName: EstimateItem.nameof("takeoffUnit"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "center", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.UnitComboBox, minLengthOrValue: EstimateItemDto.constraints.takeOffUnit.minLength, maxLengthOrValue: EstimateItemDto.constraints.takeOffUnit.maxLength, iconValueMap: undefined },
        { fieldDisplayName: "Description", fieldName: EstimateItem.nameof("description"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.description, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: EstimateItemDto.constraints.description.minLength, maxLengthOrValue: EstimateItemDto.constraints.description.maxLength, iconValueMap: undefined },
        { fieldDisplayName: "Code", fieldName: EstimateItem.nameof("code"), dataType: DataType.String, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.itemCode, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: EstimateItemDto.constraints.code.minLength, maxLengthOrValue: EstimateItemDto.constraints.code.maxLength, iconValueMap: undefined },
        { fieldDisplayName: "Grand Unit Cost", fieldName: EstimateItem.nameof("totalUnitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "Grand Total", fieldName: EstimateItem.nameof("total"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        // regular cost fields
        { fieldDisplayName: "{{name}} {{displayNameConversion}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("conversion"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameConversion", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameQuantity}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("quantity"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameQuantity", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameRate}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("rate"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameRate", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameUnitCost}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("unitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameTotal}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("total"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameUnit}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("unit"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "center", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameUnit", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.UnitComboBox, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "This item has {{name}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("isCostItemPopulated"), dataType: DataType.Boolean, /*wordWrap: false, */ format: "", width: DefaultWidth.icon, align: "center", templateTableTypeId: TypeId.CostType, templateTestProperty: "", readOnly: true, nonEditable: true, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },

        // gross total fields
        { fieldDisplayName: "{{name}} {{displayNameGrossUnitCost}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("grossUnitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameGrossUnitCost", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameGrossTotal}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("grossTotal"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameGrossTotal", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },

        // adjustment cost fields
        { fieldDisplayName: "{{name}} {{displayNameQuantityAdjustment}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("quantityAdjustment"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameQuantityAdjustment", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameCostAdjustment}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("costAdjustment"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameCostAdjustment", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameConversionAdjusted}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("conversionAdjusted"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameConversionAdjusted", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameQuantityAdjusted}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("quantityAdjusted"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameQuantityAdjusted", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameRateAdjusted}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("rateAdjusted"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameRateAdjusted", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameUnitCostAdjusted}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("unitCostAdjusted"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameUnitCostAdjusted", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} {{displayNameTotalAdjusted}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("totalAdjusted"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameTotalAdjusted", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.TextInput, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },

        // wbs fields
        { fieldDisplayName: "{{name}} Id", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("id"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.itemCode, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} Code", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("code"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsCode, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "wbsItemsHaveCodes", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} Name", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("name"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsName, align: "left", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} Quantity", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("quantity"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined},
        { fieldDisplayName: "{{name}} Unit", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("unit"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "center", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.UnitComboBox, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} Unit Price", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("unitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
        { fieldDisplayName: "{{name}} Total", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("total"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined},
    ];
        

    // TODO: the default names for fields need to come from nomenclature - for now they are hardcoded
    static buildTemplateFieldsEstimateItems(transLocoService : TranslocoService){        
        if (transLocoService)
            EstimateFieldInfoTemplates.translateDisplayNames(transLocoService); 
        
        return EstimateFieldInfoTemplates.templateFieldsEstimateItems;
    }

    static translateDisplayNames(transLocoService: TranslocoService) {
        EstimateFieldInfoTemplates.templateFieldsEstimateItems.forEach(template => {
            let fieldName = template.fieldName;
            let transLocoKey = fieldName;
            
            if (fieldName.startsWith(EstimateItem.nameof("costItemsByCode") + ".{{code}}.")) {
                let costItemFieldName = FieldPath.getObjectPathAsPartArray(fieldName)[2] as string;
                transLocoKey = "costItem_" + costItemFieldName;
            } else if (fieldName.startsWith(EstimateItem.nameof("wbsItemsByCode") + ".{{code}}.")) {
                let wbsItemFieldName = FieldPath.getObjectPathAsPartArray(fieldName)[2] as string;
                transLocoKey = "wbsItem_" + wbsItemFieldName;
            }

            let fieldDisplayName = transLocoService.translate("fieldDisplayNames.estimateItem." + transLocoKey);
            if (fieldDisplayName) {
                // transloco uses curly replacement, so we use [[ ]] instead of {{ }} in our transloco values, and
                // we also put some nicer text for the translator
                if (fieldDisplayName.indexOf("[[") >= 0) {
                    fieldDisplayName = fieldDisplayName.replace("[[costTypeName]]", "{{name}}");
                    fieldDisplayName = fieldDisplayName.replace("[[wbsTypeName]]", "{{name}}");
                    fieldDisplayName = fieldDisplayName.replace("[[", "{{");
                    fieldDisplayName = fieldDisplayName.replace("]]", "}}");
                }
                template.fieldDisplayName = fieldDisplayName;
            }
        });
    }

    static translateCostTypeDisplayNames(costType: CostType, transLocoService: TranslocoService) {
        Object.keys(costType).forEach(key => {
            let transLocoPrefix = costType.tag;
            let fieldNamePrefix = "displayName";
            if (key.startsWith(fieldNamePrefix) && costType[key]) {

                let fieldName = key;
                let transLocoKey = fieldName.replace(fieldNamePrefix, transLocoPrefix);
            
                let fieldDisplayName = transLocoService.translate("fieldDisplayNames.costType." + transLocoKey);
                if (fieldDisplayName)
                    costType[key] = fieldDisplayName;
            }

        });
    }

    // static templateFieldsEstimateItemsBasedInsertStory: TemplateFieldInfo[] = [
    //     { fieldDisplayName: "Takeoff Quantity", fieldName: EstimateItem.nameof("takeoffQuantity"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.takeoffQuantity, width: DefaultWidth.number, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
    //     { fieldDisplayName: "Unit", fieldName: EstimateItem.nameof("takeoffUnit"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "center", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.UnitComboBox, minLengthOrValue: EstimateItemDto.constraints.takeOffUnit.minLength, maxLengthOrValue: EstimateItemDto.constraints.takeOffUnit.maxLength, iconValueMap: undefined },
    //     { fieldDisplayName: "Item Description", fieldName: EstimateItem.nameof("description"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.description, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: EstimateItemDto.constraints.description.minLength, maxLengthOrValue: EstimateItemDto.constraints.description.maxLength, iconValueMap: undefined },
    //     { fieldDisplayName: "Item Code", fieldName: EstimateItem.nameof("code"), dataType: DataType.String, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.itemCode, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: EstimateItemDto.constraints.code.minLength, maxLengthOrValue: EstimateItemDto.constraints.code.maxLength, iconValueMap: undefined },
    //     { fieldDisplayName: "Grand Unit Cost", fieldName: EstimateItem.nameof("totalUnitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
    //     { fieldDisplayName: "Grand Total", fieldName: EstimateItem.nameof("total"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
    //     // regular cost fields
    //     { fieldDisplayName: "{{name}} {{displayNameConversion}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("conversion"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameConversion", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
    //     { fieldDisplayName: "{{name}} {{displayNameQuantity}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("quantity"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameQuantity", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
    //     { fieldDisplayName: "{{name}} {{displayNameRate}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("rate"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameRate", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
    //     { fieldDisplayName: "{{name}} {{displayNameUnitCost}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("unitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
    //     { fieldDisplayName: "{{name}} {{displayNameTotal}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("total"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
    //     { fieldDisplayName: "{{name}} {{displayNameUnit}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("unit"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "center", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameUnit", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },

    //     // wbs fields
    //     { fieldDisplayName: "{{name}}", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("title"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsName, align: "left", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined, iconValueMap: undefined },
    // ];

    static templateFieldsWbsItems: TemplateFieldInfo[] = [

        { "fieldDisplayName": "Id", fieldName: FieldPath.nameof<WbsItem>("id"), dataType: DataType.String, /*wordWrap: false, */ format: "N0", width: DefaultWidth.id, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { "fieldDisplayName": "Code", fieldName: FieldPath.nameof<WbsItem>("code"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsCode, align: "left", templateTableTypeId: TypeId.WbsType, templateTestProperty: "wbsItemsHaveCodes", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: WbsItemDto.constraints.code.minLength, maxLengthOrValue: WbsItemDto.constraints.code.maxLength  },
        { "fieldDisplayName": "Name", fieldName: FieldPath.nameof<WbsItem>("name"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsName, align: "left", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: WbsItemDto.constraints.name.minLength, maxLengthOrValue: WbsItemDto.constraints.name.maxLength  },
        { "fieldDisplayName": "Unit", fieldName: FieldPath.nameof<WbsItem>("unit"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "left", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.UnitComboBox, minLengthOrValue: WbsItemDto.constraints.unit.minLength, maxLengthOrValue: WbsItemDto.constraints.unit.maxLength  },
        { "fieldDisplayName": "Unit Price", fieldName: FieldPath.nameof<WbsItem>("unitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { "fieldDisplayName": "Total", fieldName: FieldPath.nameof<WbsItem>("total"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
    ];

    static templateFieldsWbsTypes: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Id", fieldName: FieldPath.nameof<WbsType>("id"), dataType: DataType.String, /*wordWrap: false, */ format: "N0", width: DefaultWidth.id, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { "fieldDisplayName": "Code", fieldName: FieldPath.nameof<WbsType>("code"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsCode, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: WbsTypeDto.constraints.code.minLength, maxLengthOrValue: WbsTypeDto.constraints.code.maxLength  },
        { "fieldDisplayName": "Name", fieldName: FieldPath.nameof<WbsType>("name"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsName, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: WbsTypeDto.constraints.name.minLength, maxLengthOrValue: WbsTypeDto.constraints.name.maxLength  },
    ];

    static templateFieldsCostTypes: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Id", fieldName: CostType.nameof("id"), dataType: DataType.String, /*wordWrap: false, */ format: "N0", width: DefaultWidth.id, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { "fieldDisplayName": "Code", fieldName: CostType.nameof("code"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsCode, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: CostTypeDto.constraints.code.minLength, maxLengthOrValue: CostTypeDto.constraints.code.maxLength  },
        { "fieldDisplayName": "Name", fieldName: CostType.nameof("name"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsName, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: CostTypeDto.constraints.name.minLength, maxLengthOrValue: CostTypeDto.constraints.name.maxLength  },
    ];

    static templateFieldsCostCenters: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Id", fieldName: CostCenter.nameof("id"), dataType: DataType.String, /*wordWrap: false, */ format: "N0", width: DefaultWidth.id, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        //{ "fieldDisplayName": "Code", fieldName: CostCenter.nameof("code"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsCode, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: CostCenterDto.constraints.code.minLength, maxLengthOrValue: CostCenterDto.constraints.code.maxLength  },
        { "fieldDisplayName": "Name", fieldName: CostCenter.nameof("name"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsName, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconValueMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: CostCenterDto.constraints.name.minLength, maxLengthOrValue: CostCenterDto.constraints.name.maxLength  },
    ];
}
