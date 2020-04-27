import { ViewInfo, ViewColumnInfo, ViewSortInfo, ViewConditionInfo, ViewInfoKeys, GroupMode, GroupOverrideDescripOrName, ViewInfoType } from "./ViewInfo"
import { ConditionCriteria } from '../field/ConditionInfo';
import { EstimateItem } from '../data/EstimateItem';
import { CostItem } from '../data/CostItem';
import { CostType } from '../data/CostType';
import { WbsItem } from '../data/WbsItem';
import { WbsType } from '../data/WbsType';
import { FieldPath } from '../field/FieldPath';
import { FieldInfo } from '../field/FieldInfo';
import { DataType } from '../field/DataType';

export class DefaultTwineViews {
    private descriptionOrNameField = FieldPath.nameof<EstimateItem>("description");

    constructor(public masterEstimateItemFieldList: FieldInfo[], public wbsCostCode?: string) {
        if (this.masterEstimateItemFieldList) {
            //console.log(`\tDisplay Name\tInternal Field Name\tWidth\talign\tFormat\t`);
            this.masterEstimateItemFieldList.forEach(fieldInfo => {
                //console.log(`\t${fieldInfo.fieldDisplayName}\t${fieldInfo.fieldName}\t${fieldInfo.width}\t${fieldInfo.align}\t${fieldInfo.format}\t`);
            });
        }
    }

    private findField(fieldName: string): FieldInfo {
        let fieldInfo = this.masterEstimateItemFieldList.firstOrDefault(f => f.fieldName == fieldName); 

        if (!fieldInfo) {
            // possible fallback logic here to make a best temp fit?
        }

        return fieldInfo;
    }

    // given a list of fieldNames, make a list of columns, using the master field list
    private createColumns(fieldNames: string[]): ViewColumnInfo[] {
        let columns: ViewColumnInfo[] = [];
        fieldNames.forEach(fieldName => {
            let fieldInfo = this.findField(fieldName);
            if (fieldInfo) {
                let column = new ViewColumnInfo(fieldInfo.fieldName, fieldInfo.dataType, fieldInfo.fieldDisplayName, fieldInfo.width, fieldInfo.align, fieldInfo.format);
                columns.push(column);
            }
        });
        
        return columns;
    }
  
    // given a list of fieldNames, make a list of sorts, using the master field list
    private createSorts(fieldNames: string[]): ViewSortInfo[] {
        let sorts: ViewSortInfo[] = [];
        fieldNames.forEach(fieldName => {
            let fieldInfo = this.findField(fieldName);
            if (fieldInfo) {
                let sort = new ViewSortInfo(EstimateItem.typeId, fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType, GroupMode.None);
                sorts.push(sort);
            }
        });
        
        return sorts;
    }


    // given a list of fieldNames, make a list of conditions (not == 0), using the master field list
    private createSimpleConditions(fieldNames: string[], criteria: ConditionCriteria, value: string | number | boolean | Date): ViewConditionInfo[] {
        let conditions: ViewConditionInfo[] = [];
        fieldNames.forEach(fieldName => {
            let fieldInfo = this.findField(fieldName);
            if (fieldInfo) {
                let condition = new ViewConditionInfo(EstimateItem.typeId, fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType, criteria, value);
              
                conditions.push(condition);
            }
        });
          
        return conditions;
    }

    
    private createWbsSortWithHeadingTotals(wbsTypeCode: string): ViewSortInfo {
        let sort: ViewSortInfo;
        let fieldNameCode = this.makeWbsFieldName(wbsTypeCode, FieldPath.nameof<WbsItem>("code"));
        let fieldNameName = this.makeWbsFieldName(wbsTypeCode, FieldPath.nameof<WbsItem>("name"));
        let fieldNameWbsItem = this.makeWbsFieldName(wbsTypeCode, undefined);

        let fieldInfo = this.findField(fieldNameCode);
        if (fieldInfo) {
            let display = "{{" + fieldNameCode + "}} - {{" + fieldNameName + "}}";  // double curly brackets are parsed by FieldUtils.resolveFieldNameCurlyKeys()

            sort = new ViewSortInfo(EstimateItem.typeId, fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType, GroupMode.HeadTotals);
            sort.groupHeadDescripOrName = new GroupOverrideDescripOrName(this.descriptionOrNameField, DataType.String, display, "Unassigned", fieldNameWbsItem);
        }
        
        return sort;
    }

    // this builds a dotted path for a cost field 
    private makeCostFieldName(costTypeCode: string, fieldName: string) {
        return FieldPath.nameof<EstimateItem>("costItemsByCode") + "." + costTypeCode + "." + fieldName;
    }
    
    // this builds a dotted path for a wbs field 
    private makeWbsFieldName(wbsTypeCode: string, fieldName: string) {
        let path = FieldPath.nameof<EstimateItem>("wbsItemsByCode") + "." + wbsTypeCode;
        if (fieldName != undefined)
            path += ("." + fieldName);
        
        return path;
    }



    // create the labor view 
    public createLaborView(laborCostTypeOrCode: CostType | string, minorWbsTypeOrCode: WbsType | string): ViewInfo {
        let viewName = "Labor"
        let costTypeCode: string = (laborCostTypeOrCode instanceof CostType) ? laborCostTypeOrCode.code : laborCostTypeOrCode;
        let minorWbsTypeCode: string = (minorWbsTypeOrCode instanceof WbsType) ? minorWbsTypeOrCode.code : minorWbsTypeOrCode;
        
        let columnFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code"),
            FieldPath.nameof<EstimateItem>("description"),
            FieldPath.nameof<EstimateItem>("takeoffQuantity"),
            FieldPath.nameof<EstimateItem>("takeoffUnit"),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantity")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
            //FieldPath.nameof<EstimateItem>("total")
        ];

        let sortFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code")
        ];

        let conditionIsTrue = [
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
            //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
            //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate"))
        ];

        let columns = this.createColumns(columnFieldNames);

        let sorts = this.createSorts(sortFieldNames);

        let conditions = this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true);

        let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
        view.type = ViewInfoType.TrimbleSupplied;

        //console.log(JSON.stringify(view.jsonAble()));
        return view;
    }

    // create the equipment view 
    public createEquipmentView(equipCostTypeOrCode: CostType | string, minorWbsTypeOrCode: WbsType | string): ViewInfo {
        let viewName = "Equipment";
        let costTypeCode: string = (equipCostTypeOrCode instanceof CostType) ? equipCostTypeOrCode.code : equipCostTypeOrCode;
        let minorWbsTypeCode: string = (minorWbsTypeOrCode instanceof WbsType) ? minorWbsTypeOrCode.code : minorWbsTypeOrCode;
 
        let columnFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code"),
            FieldPath.nameof<EstimateItem>("description"),
            FieldPath.nameof<EstimateItem>("takeoffQuantity"),
            FieldPath.nameof<EstimateItem>("takeoffUnit"),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantity")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
            //FieldPath.nameof<EstimateItem>("total")
        ];
      
        let sortFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code")
        ];

        let conditionIsTrue = [
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
            // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
            // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate"))
        ];


        let columns = this.createColumns(columnFieldNames);
    
        let sorts = this.createSorts(sortFieldNames);
      
        let conditions = this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true);

        let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
        view.type = ViewInfoType.TrimbleSupplied;

        //console.log(JSON.stringify(view.jsonAble()));
        return view;
    }

    // create the Material view 
    public createMaterialView(materialCostType: CostType | string, minorWbsTypeOrCode: WbsType | string): ViewInfo {
        let viewName = "Material"
        let costTypeCode: string = (materialCostType instanceof CostType) ? materialCostType.code : materialCostType;
        let minorWbsTypeCode: string = (minorWbsTypeOrCode instanceof WbsType) ? minorWbsTypeOrCode.code : minorWbsTypeOrCode;
         
        let columnFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code"),
            FieldPath.nameof<EstimateItem>("description"),
            FieldPath.nameof<EstimateItem>("takeoffQuantity"),
            FieldPath.nameof<EstimateItem>("takeoffUnit"),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate")), // material price
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantityAdjustment")), //  waste
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantity")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
            //FieldPath.nameof<EstimateItem>("total")
        ];

        let sortFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code")
        ];
          
        let conditionIsTrue = [
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
            // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")), // test also material price?
            // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantityAdjustment"))  // test also material waste? 
        ];
      
        let columns = this.createColumns(columnFieldNames);

        let sorts = this.createSorts(sortFieldNames);

        let conditions = this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true);

        let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
        view.type = ViewInfoType.TrimbleSupplied;

        //console.log(JSON.stringify(view.jsonAble()));
        return view;
    }

    // create the Subcontractor view 
    public createSubcontractorView(subcontractorCostTypeOrCode: CostType | string, minorWbsTypeOrCode: WbsType | string): ViewInfo {
        let viewName = "Subcontractor"
        let costTypeCode: string = (subcontractorCostTypeOrCode instanceof CostType) ? subcontractorCostTypeOrCode.code : subcontractorCostTypeOrCode;
        let minorWbsTypeCode: string = (minorWbsTypeOrCode instanceof WbsType) ? minorWbsTypeOrCode.code : minorWbsTypeOrCode;
        
        let columnFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code"),
            FieldPath.nameof<EstimateItem>("description"),
            FieldPath.nameof<EstimateItem>("takeoffQuantity"),
            FieldPath.nameof<EstimateItem>("takeoffUnit"),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantity")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
            //FieldPath.nameof<EstimateItem>("total")
        ];

        let sortFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code")
        ];

        let conditionIsTrue = [
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
            // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
            // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
        ];

        let columns = this.createColumns(columnFieldNames);

        let sorts = this.createSorts(sortFieldNames);

        let conditions = this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true);

        let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
        view.type = ViewInfoType.TrimbleSupplied;

        //console.log(JSON.stringify(view.jsonAble()));
        return view;
    }


    // create the Other view 
    public createOtherView(otherCostTypeOrCode: CostType | string, minorWbsTypeOrCode: WbsType | string): ViewInfo {
        let viewName = "Other"
        let costTypeCode: string = (otherCostTypeOrCode instanceof CostType) ? otherCostTypeOrCode.code : otherCostTypeOrCode;
        let minorWbsTypeCode: string = (minorWbsTypeOrCode instanceof WbsType) ? minorWbsTypeOrCode.code : minorWbsTypeOrCode;
        
        let columnFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code"),
            FieldPath.nameof<EstimateItem>("description"),
            FieldPath.nameof<EstimateItem>("takeoffQuantity"),
            FieldPath.nameof<EstimateItem>("takeoffUnit"),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
            //FieldPath.nameof<EstimateItem>("total")
        ];

        let sortFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code")
        ];

        let conditionIsTrue = [
            this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
            //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
        ];

        let columns = this.createColumns(columnFieldNames);

        let sorts = this.createSorts(sortFieldNames);

        let conditions = this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true);

        let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
        view.type = ViewInfoType.TrimbleSupplied;

        //console.log(JSON.stringify(view.jsonAble()));
        return view;
    }
  
    // create the Unit Prices view 
    public createUnitPricesView(laborCostTypeOrCode: CostType | string, equipCostTypeOrCode: CostType | string, materialCostType: CostType | string, subcontractorCostTypeOrCode: CostType | string, otherCostTypeOrCode: CostType | string, minorWbsTypeOrCode: WbsType | string): ViewInfo {
        let viewName = "Unit Prices"
        let laborCostTypeCode: string = (laborCostTypeOrCode instanceof CostType) ? laborCostTypeOrCode.code : laborCostTypeOrCode;
        let equipmentCostTypeCode: string = (equipCostTypeOrCode instanceof CostType) ? equipCostTypeOrCode.code : equipCostTypeOrCode;
        let materialCostTypeCode: string = (materialCostType instanceof CostType) ? materialCostType.code : materialCostType;
        let subcontractorCostTypeCode: string = (subcontractorCostTypeOrCode instanceof CostType) ? subcontractorCostTypeOrCode.code : subcontractorCostTypeOrCode;
        let otherCostTypeCode: string = (otherCostTypeOrCode instanceof CostType) ? otherCostTypeOrCode.code : otherCostTypeOrCode;
        let minorWbsTypeCode: string = (minorWbsTypeOrCode instanceof WbsType) ? minorWbsTypeOrCode.code : minorWbsTypeOrCode;
        
        let columnFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code"),
            FieldPath.nameof<EstimateItem>("description"),
            FieldPath.nameof<EstimateItem>("takeoffQuantity"),
            FieldPath.nameof<EstimateItem>("takeoffUnit"),
            this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            //this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            //this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            //this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            //this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            //this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("total")),
            FieldPath.nameof<EstimateItem>("totalUnitCost"),
            FieldPath.nameof<EstimateItem>("total")
        ];

        let sortFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code")
        ];

        //let conditionIsTrue = [
        //];

        let columns = this.createColumns(columnFieldNames);

        let sorts = this.createSorts(sortFieldNames);

        let conditions = [];//this.createNonZeroConditions(conditionIsTrue);

        let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
        view.type = ViewInfoType.TrimbleSupplied;

        //console.log(JSON.stringify(view.jsonAble()));
        return view;
    }

    // create the Unit Prices view 
    public createTakeoffView(laborCostTypeOrCode: CostType | string, equipCostTypeOrCode: CostType | string, materialCostType: CostType | string, subcontractorCostTypeOrCode: CostType | string, otherCostTypeOrCode: CostType | string, minorWbsTypeOrCode: WbsType | string): ViewInfo {
        let viewName = "Item Takeoff"
        let laborCostTypeCode: string = (laborCostTypeOrCode instanceof CostType) ? laborCostTypeOrCode.code : laborCostTypeOrCode;
        let equipmentCostTypeCode: string = (equipCostTypeOrCode instanceof CostType) ? equipCostTypeOrCode.code : equipCostTypeOrCode;
        let materialCostTypeCode: string = (materialCostType instanceof CostType) ? materialCostType.code : materialCostType;
        let subcontractorCostTypeCode: string = (subcontractorCostTypeOrCode instanceof CostType) ? subcontractorCostTypeOrCode.code : subcontractorCostTypeOrCode;
        let otherCostTypeCode: string = (otherCostTypeOrCode instanceof CostType) ? otherCostTypeOrCode.code : otherCostTypeOrCode;
        let minorWbsTypeCode: string = (minorWbsTypeOrCode instanceof WbsType) ? minorWbsTypeOrCode.code : minorWbsTypeOrCode;
        
        let columnFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code"),
            FieldPath.nameof<EstimateItem>("description"),
            FieldPath.nameof<EstimateItem>("takeoffQuantity"),
            FieldPath.nameof<EstimateItem>("takeoffUnit"),

            this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("conversion")),
            this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("quantity")),
            this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("rate")),
            this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("total")),

            this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("conversion")),
            this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("quantity")),
            this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("total")),

            this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("quantityAdjustment")), //  waste
            this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("unit")),
            this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("conversion")),
            this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("quantity")),
            this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("rate")), // material price
            this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("total")),

            this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("conversion")),
            this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("quantity")),
            this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("rate")),
            this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("total")),
            
            this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
            this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("total")),
            FieldPath.nameof<EstimateItem>("totalUnitCost"),
            FieldPath.nameof<EstimateItem>("total")
        ];

        let sortFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code")
        ];

        //let conditionIsTrue = [
        //];

        let columns = this.createColumns(columnFieldNames);

        let sorts = this.createSorts(sortFieldNames);

        let conditions = [];//this.createNonZeroConditions(conditionNonZeroFieldNames);

        let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
        view.type = ViewInfoType.TrimbleSupplied;

        view.key = ViewInfoKeys.ItemTakeoff;
        view.sortsNotUserChangeable = true;
        //console.log(JSON.stringify(view.jsonAble()));
        return view;
    }

    // create the Incomplete Items view
    public createIncompleteItemsView(
        laborCostTypeOrCode: CostType | string,
        equipCostTypeOrCode: CostType | string,
        materialCostType: CostType | string,
        subcontractorCostTypeOrCode: CostType | string,
        otherCostTypeOrCode: CostType | string,
        minorWbsTypeOrCode: WbsType | string): ViewInfo {
        
        let viewName = "Incomplete Items"
        let laborCostTypeCode: string = (laborCostTypeOrCode instanceof CostType) ? laborCostTypeOrCode.code : laborCostTypeOrCode;
        let equipmentCostTypeCode: string = (equipCostTypeOrCode instanceof CostType) ? equipCostTypeOrCode.code : equipCostTypeOrCode;
        let materialCostTypeCode: string = (materialCostType instanceof CostType) ? materialCostType.code : materialCostType;
        let subcontractorCostTypeCode: string = (subcontractorCostTypeOrCode instanceof CostType) ? subcontractorCostTypeOrCode.code : subcontractorCostTypeOrCode;
        let otherCostTypeCode: string = (otherCostTypeOrCode instanceof CostType) ? otherCostTypeOrCode.code : otherCostTypeOrCode;
        let minorWbsTypeCode: string = (minorWbsTypeOrCode instanceof WbsType) ? minorWbsTypeOrCode.code : minorWbsTypeOrCode;
        
        let columnFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code"),
            FieldPath.nameof<EstimateItem>("description"),
            FieldPath.nameof<EstimateItem>("takeoffQuantity"),
            FieldPath.nameof<EstimateItem>("takeoffUnit"),
            this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("total")),
            FieldPath.nameof<EstimateItem>("totalUnitCost"),
            FieldPath.nameof<EstimateItem>("total")
        ];

        let sortFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code")
        ];

        let conditionZeroFieldNames = [
            FieldPath.nameof<EstimateItem>("takeoffQuantity")
        ];

        let columns = this.createColumns(columnFieldNames);

        let sorts = this.createSorts(sortFieldNames);

        let conditions = this.createSimpleConditions(conditionZeroFieldNames, ConditionCriteria.EqualTo, 0);

        let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
        view.type = ViewInfoType.TrimbleSupplied;
        
        //console.log(JSON.stringify(view.jsonAble()));
        return view;
    }

    // create the Incomplete Items view 
    public createTotalsByMinorSectionView(
        laborCostTypeOrCode: CostType | string,
        equipCostTypeOrCode: CostType | string,
        materialCostType: CostType | string,
        subcontractorCostTypeOrCode: CostType | string,
        otherCostTypeOrCode: CostType | string,
        minorWbsTypeOrCode: WbsType | string): ViewInfo {
        let viewName = "Totals By Minor Section"
        let laborCostTypeCode: string = (laborCostTypeOrCode instanceof CostType) ? laborCostTypeOrCode.code : laborCostTypeOrCode;
        let equipmentCostTypeCode: string = (equipCostTypeOrCode instanceof CostType) ? equipCostTypeOrCode.code : equipCostTypeOrCode;
        let materialCostTypeCode: string = (materialCostType instanceof CostType) ? materialCostType.code : materialCostType;
        let subcontractorCostTypeCode: string = (subcontractorCostTypeOrCode instanceof CostType) ? subcontractorCostTypeOrCode.code : subcontractorCostTypeOrCode;
        let otherCostTypeCode: string = (otherCostTypeOrCode instanceof CostType) ? otherCostTypeOrCode.code : otherCostTypeOrCode;
        let minorWbsTypeCode: string = (minorWbsTypeOrCode instanceof WbsType) ? minorWbsTypeOrCode.code : minorWbsTypeOrCode;
        
        let columnFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code"),
            FieldPath.nameof<EstimateItem>("description"),
            FieldPath.nameof<EstimateItem>("takeoffQuantity"),
            FieldPath.nameof<EstimateItem>("takeoffUnit"),
            this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("total")),
            this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("total")),
            FieldPath.nameof<EstimateItem>("totalUnitCost"),
            FieldPath.nameof<EstimateItem>("total")
        ];

        let sortFieldNames = [
            this.makeWbsFieldName(minorWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
            FieldPath.nameof<EstimateItem>("code")
        ];

        //let conditionNonZeroFieldNames = [
        //    FieldPath.nameof<EstimateItem>("takeoffQuantity")
        //];

        let columns = this.createColumns(columnFieldNames);

        let groupSort = this.createWbsSortWithHeadingTotals(minorWbsTypeCode);
        let extraSorts = this.createSorts(sortFieldNames);
        let conditions = [];

        let sorts = [];
        if (groupSort)
            sorts.push(groupSort);
        extraSorts.forEach(sort => sorts.push(sort));
        
        let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
        view.type = ViewInfoType.TrimbleSupplied;

        //console.log(JSON.stringify(view.jsonAble()));
        return view;
    }
    
    // temp hack;
    getViewByName(name: string) {
        switch (name) {
            case "Labor":
                return this.createLaborView("Labor", "MasterFormat_3");

            case "Material":
                return this.createMaterialView("Material", "MasterFormat_3");

            case "Equipment":
                return this.createEquipmentView("Equipment", "MasterFormat_3");

            case "Subcontractor":
                return this.createSubcontractorView("Subcontractor", "MasterFormat_3");

            case "Other":
                return this.createOtherView("Other", "MasterFormat_3");

            case "Incomplete Items":
                return this.createIncompleteItemsView("Labor", "Equipment", "Material", "Subcontractor", "Other", "MasterFormat_3");

            case "Unit Prices":
                return this.createUnitPricesView("Labor", "Equipment", "Material", "Subcontractor", "Other", "MasterFormat_3");

            case "Item Takeoff":
                return this.createTakeoffView("Labor", "Equipment", "Material", "Subcontractor", "Other", "MasterFormat_3");
            
            case "Totals By Minor Section":
                return this.createTotalsByMinorSectionView("Labor", "Equipment", "Material", "Subcontractor", "Other", "MasterFormat_3");
        }
    
        return undefined;
    }

    getViewNames(): string[] {
        let names = ["Labor", "Material", "Equipment", "Subcontractor", "Other", "Incomplete Items", "Unit Prices", "Item Takeoff", "Totals By Minor Section"];
    
        return names;
    }
    

}