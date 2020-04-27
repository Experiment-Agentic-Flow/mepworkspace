import { DataType } from '../field/DataType';
import { FieldPath } from '../field/FieldPath';
import { TemplateFieldInfo } from '../field/TemplateFieldInfo';
import { DataEntryMode } from '../field/FieldInfo';
import { TypeId } from './TypeId';
import { EstimateItem } from '../data/EstimateItem';
import { WbsItemLike as WbsItem } from '../data/WbsLike';
import { WbsTypeLike as WbsType } from '../data/WbsLike';
import { CostType } from '../data/CostType';
import { CostItem } from '../data/CostItem';
import { CostCenter } from '../data/CostCenter';
import { ItemDto as EstimateItemDto } from 'apps/twineui/src/app/dto/item';
import { WbsDto as WbsItemDto } from 'apps/twineui/src/app/dto/wbs';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { CostTypeDto } from 'apps/twineui/src/app/dto/costtype';
import { CostDto as CostItemDto } from 'apps/twineui/src/app/dto/cost';
import { CostCenterDto } from 'apps/twineui/src/app/dto/costcenter';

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
    itemCode = 80,    
     
    // This is sized also so columns labels with  "Subcontractor" won't clip to "Subcontracto" :)
     number = 110,
    
    // a little extra room for currency symbol, which might display as $10.50 or 10.50 EUR or whatever
     currency =  120,
    
     unit = 80,    
    wbsCode = 150,   
    wbsName = 250,    
    
    // any field not listed above
    default = 150,       
}

export class EstimateFieldInfoTemplates  {
    
  // TODO: the default names for fields need to come from nomenclature - for now they are hardcoded
    static templateFieldsEstimateItems: TemplateFieldInfo[] = [

        { fieldDisplayName: "Id", fieldName: EstimateItem.nameof("id"), dataType: DataType.Number, /*wordWrap: false, */ format: "", width: DefaultWidth.default, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "Parent Id", fieldName: EstimateItem.nameof("parentItemId"), dataType: DataType.Number, /*wordWrap: false, */ format: "", width: DefaultWidth.default, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false,iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "Formula Id", fieldName: EstimateItem.nameof("formulaId"), dataType: DataType.Number, /*wordWrap: false, */ format: "", width: DefaultWidth.default, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },

        { fieldDisplayName: "Takeoff Quantity", fieldName: EstimateItem.nameof("takeoffQuantity"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.takeoffQuantity, width: DefaultWidth.number, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { fieldDisplayName: "Takeoff Unit", fieldName: EstimateItem.nameof("takeoffUnit"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "center", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.UnitComboBox, minLengthOrValue: EstimateItemDto.constraints.takeOffUnit.minLength, maxLengthOrValue: EstimateItemDto.constraints.takeOffUnit.maxLength  },
        { fieldDisplayName: "Description", fieldName: EstimateItem.nameof("description"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.description, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: EstimateItemDto.constraints.description.minLength, maxLengthOrValue: EstimateItemDto.constraints.description.maxLength  },
        { fieldDisplayName: "Item Code", fieldName: EstimateItem.nameof("code"), dataType: DataType.String, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.itemCode, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: EstimateItemDto.constraints.code.minLength, maxLengthOrValue: EstimateItemDto.constraints.code.maxLength  },
        { fieldDisplayName: "Grand Unit Cost", fieldName: EstimateItem.nameof("totalUnitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { fieldDisplayName: "Grand Total", fieldName: EstimateItem.nameof("total"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        // regular cost fields
        { fieldDisplayName: "{{name}} {{displayNameConversion}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("conversion"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameConversion", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} {{displayNameQuantity}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("quantity"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameQuantity", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} {{displayNameRate}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("rate"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameRate", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { fieldDisplayName: "{{name}} {{displayNameUnitCost}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("unitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { fieldDisplayName: "{{name}} {{displayNameTotal}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("total"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} {{displayNameUnit}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("unit"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "center", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameUnit", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "This item has {{name}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("isCostItemPopulated"), dataType: DataType.Boolean, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "center", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameUnit", readOnly: true, nonEditable: true, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },

        // gross total fields
        { fieldDisplayName: "{{name}} {{displayNameGrossUnitCost}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("grossUnitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameGrossUnitCost", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} {{displayNameGrossTotal}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("grossTotal"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameGrossTotal", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        
        // adjustment cost fields
        { fieldDisplayName: "{{name}} {{displayNameQuantityAdjustment}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("quantityAdjustment"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameQuantityAdjustment", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} {{displayNameCostAdjustment}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("costAdjustment"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameCostAdjustment", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} {{displayNameConversionAdjusted}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("conversionAdjusted"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameConversionAdjusted", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} {{displayNameQuantityAdjusted}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("quantityAdjusted"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameQuantityAdjusted", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} {{displayNameRateAdjusted}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("rateAdjusted"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameRateAdjusted", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} {{displayNameUnitCostAdjusted}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("unitCostAdjusted"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameUnitCostAdjusted", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} {{displayNameTotalAdjusted}}", fieldName: EstimateItem.nameof("costItemsByCode") + ".{{code}}." + CostItem.nameof("totalAdjusted"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.CostType, templateTestProperty: "displayNameTotalAdjusted", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
   
        // wbs fields
        { fieldDisplayName: "{{name}} Id", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("id"), dataType: DataType.Number, /*wordWrap: false, */ format: "", width: DefaultWidth.default, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} Code", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("code"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsCode, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "wbsItemsHaveCodes", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { fieldDisplayName: "{{name}} Name", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("name"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsName, align: "left", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { fieldDisplayName: "{{name}} Quantity", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("quantity"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.number, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { fieldDisplayName: "{{name}} Unit", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("unit"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "center", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.UnitComboBox, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { fieldDisplayName: "{{name}} Unit Price", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("unitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { fieldDisplayName: "{{name}} Total", fieldName: EstimateItem.nameof("wbsItemsByCode") + ".{{code}}." + FieldPath.nameof<WbsItem>("total"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.currency, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
    ];

    static templateFieldsWbsItems: TemplateFieldInfo[] = [

        { "fieldDisplayName": "Id", fieldName: FieldPath.nameof<WbsItem>("id"), dataType: DataType.Number, /*wordWrap: false, */ format: "N0", width: DefaultWidth.default, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { "fieldDisplayName": "Code", fieldName: FieldPath.nameof<WbsItem>("code"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsCode, align: "left", templateTableTypeId: TypeId.WbsType, templateTestProperty: "wbsItemsHaveCodes", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: WbsItemDto.constraints.code.minLength, maxLengthOrValue: WbsItemDto.constraints.code.maxLength  },
        { "fieldDisplayName": "Name", fieldName: FieldPath.nameof<WbsItem>("name"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsName, align: "left", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: WbsItemDto.constraints.name.minLength, maxLengthOrValue: WbsItemDto.constraints.name.maxLength  },
        { "fieldDisplayName": "Unit", fieldName: FieldPath.nameof<WbsItem>("unit"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.unit, align: "left", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.UnitComboBox, minLengthOrValue: WbsItemDto.constraints.unit.minLength, maxLengthOrValue: WbsItemDto.constraints.unit.maxLength  },
        { "fieldDisplayName": "Unit Price", fieldName: FieldPath.nameof<WbsItem>("unitCost"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.unitCostRate, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { "fieldDisplayName": "Total", fieldName: FieldPath.nameof<WbsItem>("total"), dataType: DataType.Number, /*wordWrap: false, */ format: DefaultFormat.total, width: DefaultWidth.number, align: "right", templateTableTypeId: TypeId.WbsType, templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
    ];

    static templateFieldsWbsTypes: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Id", fieldName: FieldPath.nameof<WbsType>("id"), dataType: DataType.Number, /*wordWrap: false, */ format: "N0", width: DefaultWidth.default, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined  },
        { "fieldDisplayName": "Code", fieldName: FieldPath.nameof<WbsType>("code"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsCode, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: WbsTypeDto.constraints.code.minLength, maxLengthOrValue: WbsTypeDto.constraints.code.maxLength  },
        { "fieldDisplayName": "Name", fieldName: FieldPath.nameof<WbsType>("name"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsName, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: WbsTypeDto.constraints.name.minLength, maxLengthOrValue: WbsTypeDto.constraints.name.maxLength  },
    ];

    static templateFieldsCostTypes: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Id", fieldName: CostType.nameof("id"), dataType: DataType.Number, /*wordWrap: false, */ format: "N0", width: DefaultWidth.default, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        { "fieldDisplayName": "Code", fieldName: CostType.nameof("code"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsCode, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: CostTypeDto.constraints.code.minLength, maxLengthOrValue: CostTypeDto.constraints.code.maxLength  },
        { "fieldDisplayName": "Name", fieldName: CostType.nameof("name"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsName, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: CostTypeDto.constraints.name.minLength, maxLengthOrValue: CostTypeDto.constraints.name.maxLength  },
    ];

    static templateFieldsCostCenters: TemplateFieldInfo[] = [
        { "fieldDisplayName": "Id", fieldName: CostCenter.nameof("id"), dataType: DataType.Number, /*wordWrap: false, */ format: "N0", width: DefaultWidth.default, align: "right", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: undefined, maxLengthOrValue: undefined },
        //{ "fieldDisplayName": "Code", fieldName: CostCenter.nameof("code"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsCode, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: CostCenterDto.constraints.code.minLength, maxLengthOrValue: CostCenterDto.constraints.code.maxLength  },
        { "fieldDisplayName": "Name", fieldName: CostCenter.nameof("name"), dataType: DataType.String, /*wordWrap: false, */ format: "", width: DefaultWidth.wbsName, align: "left", templateTableTypeId: "", templateTestProperty: "", readOnly: false, nonEditable: false, iconMap: undefined, dataEntryMode: DataEntryMode.None, minLengthOrValue: CostCenterDto.constraints.name.minLength, maxLengthOrValue: CostCenterDto.constraints.name.maxLength  },
    ];
}
