import { ViewInfo, ViewColumnInfo, ViewSortInfo, ViewConditionInfo, ViewInfoKeys, GroupMode, ViewInfoType } from "@hcworkspace/ecui/ui-common"
import { ConditionCriteria, DataType } from "@hcworkspace/ecui/utils-common-model";
import { EstimateItem } from '../data/estimate-item';
import { CostItem } from '../data/cost-item';
import { CostType } from '../data/cost-type';
import { WbsItem } from '../data/WbsItem';
import { WbsType } from '../data/WbsType';
import { FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { TranslocoService } from "@jsverse/transloco";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { TotalsPageRowItem, TotalsPageRowItemType } from "../data/totals-page-row-item";
import { TypeId } from "../data/TypeId";
import { TotalsPageItemCalculatedValue } from "../data/totalspageitem";
import { TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { EstimateViewSortOrGroup } from "./EstimateViewSortOrGroup";
import { WbsHierarchy } from "../data/wbs-hierarchy-type-item";

export class DefaultTwineViews {
  private descriptionOrNameField = FieldPath.nameof<EstimateItem>("description");
  private laborCostType: CostType;
  private matCostType: CostType;
  private equipCostType: CostType;
  private subsCostType: CostType;
  private otherCostType: CostType;
  private namedViews: { name: string, creator: () => ViewInfo }[] = [];
  private labelOverride: { [fieldName: string]: string; } = {};
  private translationLanguageChanged: TranslationLanguageChanged;

  constructor(private translation: TranslocoService, public masterEstimateItemFieldList: FieldInfo[], public masterTotalsPageItemFieldList: FieldInfo[], public masterWbsItemFieldList: FieldInfo[], public costTypes: CostType[], public keyWbsType?: WbsType) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    // we already have removed unused deleted cost types fro estimate.costTypes
    this.laborCostType = costTypes.find(ct => ct.isLaborCostType);
    this.matCostType = costTypes.find(ct => ct.isMaterialCostType);
    this.equipCostType = costTypes.find(ct => ct.isEquipmentCostType);
    this.subsCostType = costTypes.find(ct => ct.isSubcontractorCostType);
    this.otherCostType = costTypes.find(ct => ct.isOtherCostType);
  }

  dispose() {
    this.translationLanguageChanged.destroy();
  }

  languageChanged() {
    this.initializeNamedViewsMap();

    // The twine views columns  are created with the label set to the fieldDisplayname (which is the default thing to do for a column)
    // but we want some columns names to be different

    //Passing translation string as Field display name for ticket - MEPTW-1781
    this.labelOverride[FieldPath.nameof<EstimateItem>("takeoffUnit")] = this.translation.translate('columnLabelOverride.estimateItem.takeoffUnit');
    this.labelOverride[FieldPath.nameof<EstimateItem>("description")] = this.translation.translate('columnLabelOverride.estimateItem.description');
  }

  private findField(fieldName: string, viewRecTypeId = TypeId.EstimateItem): FieldInfo {
    let fieldInfo:FieldInfo;
    if (viewRecTypeId === TypeId.EstimateItem) {
      fieldInfo = this.masterEstimateItemFieldList.find(f => f.fieldName === fieldName);
    } else if (viewRecTypeId === TypeId.TotalsPageRowItem) {
      fieldInfo = this.masterTotalsPageItemFieldList.find(f => f.fieldName === fieldName);
    } else if (viewRecTypeId === TypeId.WbsItem) {
      fieldInfo = this.masterWbsItemFieldList.find(f => f.fieldName === fieldName);
    }

    if (!fieldInfo) {
    }

    return fieldInfo;
  }

  static getWbsInUseCondition(): ViewConditionInfo {
    return undefined;

    // we need to decide if we want to restrict to is assigned
    const condInUse = new ViewConditionInfo(
      WbsItem.typeId,
      WbsItem.nameof("isAssigned"),
      "Is Assigned",
      DataType.Boolean,
      ConditionCriteria.EqualTo,
      true
    );

    condInUse.booleanOr = false;
    return condInUse;
  }

  static getIsWbsHierarchyConditions(wbsHierarchy: WbsHierarchy): ViewConditionInfo[] {
    const cond = new ViewConditionInfo(
      WbsItem.typeId,
      FieldPath.makeObjectPath(WbsItem.nameof("wbsType"), WbsType.nameof("code")),
      'Wbs Type Hierarchy',
      DataType.String,
      ConditionCriteria.EndsWith,
      wbsHierarchy.code
    );

    cond.value = wbsHierarchy.code;
    cond.booleanOr = false;

    const conds = [cond];

    const condInUse = DefaultTwineViews.getWbsInUseCondition();
    if (condInUse) {
      conds.push(condInUse);
    }

    return conds;
  }

  static getIsWbsTypeConditions(wbsType: WbsType): ViewConditionInfo[] {
    const cond = new ViewConditionInfo(
      WbsItem.typeId,
      FieldPath.makeObjectPath(WbsItem.nameof("wbsType"), WbsType.nameof("code")),
      "Wbs Type: " + wbsType.name,
      DataType.String,
      ConditionCriteria.EqualTo
    );

    cond.value = wbsType.code;
    cond.booleanOr = false;

    const conds = [cond];

    const condInUse = DefaultTwineViews.getWbsInUseCondition();
    if (condInUse) {
      conds.push(condInUse);
    }

    return conds;
  }

  private createColumns(fieldNames: string[], viewName: string, viewRecTypeId = TypeId.EstimateItem): ViewColumnInfo[] {
    const columns: ViewColumnInfo[] = [];

    // DEBUG: can add fieldNames here that you want to see in the TWINE views while debugging
    // TODO: Uncomment when needed
    /*const debugColumnFieldNames: string[] = [

      // seeing the ids of items is helpful for debugging all sorts of things!
      //EstimateItem.nameof("id"),
      //EstimateItem.nameof("order"),
    ];

    debugColumnFieldNames.forEach(fieldName => {
      const fieldInfo = this.findField(fieldName, viewRecTypeId);
      if (fieldInfo) {
        const column = new ViewColumnInfo(fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType, fieldInfo.width, fieldInfo.align, fieldInfo.format);
        Object.assign(column, fieldInfo);
        columns.push(column);
      }
    });*/

    fieldNames.forEach(fieldName => {
      const fieldInfo = this.findField(fieldName, viewRecTypeId);
      if (fieldInfo) {
        const column = new ViewColumnInfo(fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType, fieldInfo.width, fieldInfo.align, fieldInfo.format);
        Object.assign(column, fieldInfo);
        const overrideLabel = this.labelOverride[column.fieldName];
        if (overrideLabel) {
          column.label = overrideLabel;
        }

        columns.push(column);
      }
    });

    // Uncomment if to warn when numbers of columns mismatch
    //if (fieldNames.length == columns.length) console.log(`${viewName} created ${columns.length} columns from ${fieldNames.length} names`)
    return columns;
  }

  // given a list of fieldNames, make a list of sorts, using the master field list
  private createSorts(fieldNames: string[], viewRecTypeId = TypeId.EstimateItem): ViewSortInfo[] {
    const sorts: ViewSortInfo[] = [];
    fieldNames.forEach(fieldName => {
      const fieldInfo = this.findField(fieldName, viewRecTypeId);
      if (fieldInfo) {
        const sort = new ViewSortInfo(EstimateItem.typeId, fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType, GroupMode.None);
        sorts.push(sort);
      }
    });

    // TODO: fix this in ViewTable, this is just temp
    //let orderSort = new ViewSortInfo(EstimateItem.typeId, EstimateItem.nameof("order"), "Takeoff Order", DataType.Number, GroupMode.None);
    //sorts.push(orderSort);

    return sorts;
  }


  // given a list of fieldNames, make a list of conditions (not == 0), using the master field list
  private createSimpleConditions(fieldNames: string[], criteria: ConditionCriteria, value: string | number | boolean | Date, viewRecTypeId = TypeId.EstimateItem): ViewConditionInfo[] {
    const conditions: ViewConditionInfo[] = [];
    fieldNames.forEach(fieldName => {
      const fieldInfo = this.findField(fieldName, viewRecTypeId);
      if (fieldInfo) {
        const condition = new ViewConditionInfo(EstimateItem.typeId, fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType, criteria, value);
        condition.booleanOr = true;

        conditions.push(condition);
      }
    });

    return conditions;
  }

  private createWbsSortWithHeadingTotals(wbsTypeFieldInfo: FieldInfo): ViewSortInfo {
    return EstimateViewSortOrGroup.createGroupOrSortHeadingTotals(wbsTypeFieldInfo, this.translation, true);
  }

  // this builds a dotted path for a cost field
  private makeCostFieldName(costTypeCode: string, fieldName: string) {
    return FieldPath.nameof<EstimateItem>("costItemsByCode") + "." + costTypeCode + "." + fieldName;
  }

  // this builds a dotted path for a wbs field
  private makeWbsFieldName(wbsTypeCode: string, fieldName: string) {
    let path = FieldPath.nameof<EstimateItem>("wbsItemsByCode") + "." + wbsTypeCode;
    if (fieldName !== undefined) {
      path += ("." + fieldName);
    }

    return path;
  }



  // create the labor view
  public createLaborView(): ViewInfo {
    const viewName = "Labor"
    const costTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    const keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    const columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      //FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversionUnit")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantity")), //hours
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("code")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
      //FieldPath.nameof<EstimateItem>("total")
    ];

    const sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    //const conditionIsTrue = [
    //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
    //];

    const conditionIsNonZero = [
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate"))
    ];

    const columns = this.createColumns(columnFieldNames, viewName);

    const sorts = this.createSorts(sortFieldNames);

    let conditions: ViewConditionInfo[] = [];

    //if (conditionIsTrue && conditionIsTrue.length) {
    //  conditions = conditions.concat(this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true));
    //}

    if (conditionIsNonZero && conditionIsNonZero.length) {
      conditions = conditions.concat(this.createSimpleConditions(conditionIsNonZero, ConditionCriteria.NotEqualTo, 0));
    }

    const view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.labor');
    view.id = viewName;
    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }

  // create the equipment view
  public createEquipmentView(): ViewInfo {
    const viewName = "Equipment";
    const costTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    const keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    const columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      //FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversionUnit")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantity")), //hours
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("code")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
      //FieldPath.nameof<EstimateItem>("total")
    ];

    const sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    const conditionIsNonZero = [
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate"))
    ];


    const columns = this.createColumns(columnFieldNames, viewName);

    const sorts = this.createSorts(sortFieldNames);

    let conditions: ViewConditionInfo[] = [];

    if (conditionIsNonZero && conditionIsNonZero.length) {
      conditions = conditions.concat(this.createSimpleConditions(conditionIsNonZero, ConditionCriteria.NotEqualTo, 0));
    }

    const view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.equipment');
    view.id = viewName;

    return view;
  }

  // create the Material view
  public createMaterialView(): ViewInfo {
    const viewName = "Materials"
    const costTypeCode: string = this.matCostType ? this.matCostType.code : "";
    const keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    const columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),

      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate")), // material price
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unit")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantityAdjustment")), //  waste
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantityAdjusted")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
    ];

    const sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    //const conditionIsTrue = [
    //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
    //];

    const conditionIsNonZero = [
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate")),
      //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantity")),
      // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantityAdjustment"))
    ];

    const columns = this.createColumns(columnFieldNames, viewName);

    const sorts = this.createSorts(sortFieldNames);

    let conditions: ViewConditionInfo[] = [];

    if (conditionIsNonZero && conditionIsNonZero.length) {
      conditions = conditions.concat(this.createSimpleConditions(conditionIsNonZero, ConditionCriteria.NotEqualTo, 0));
    }

    const view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.materials');
    view.id = viewName;

    return view;
  }

  // create the Subcontractor view
  public createSubcontractorView(): ViewInfo {
    const viewName = "Subcontractor"
    const costTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    const keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    const columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversionUnit")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantity")), //hours
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
    ];

    const sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];
    const conditionIsNonZero = [
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost"))
    ];

    const columns = this.createColumns(columnFieldNames, viewName);

    const sorts = this.createSorts(sortFieldNames);

    let conditions: ViewConditionInfo[] = [];

    if (conditionIsNonZero && conditionIsNonZero.length) {
      conditions = conditions.concat(this.createSimpleConditions(conditionIsNonZero, ConditionCriteria.NotEqualTo, 0));
    }

    const view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.subcontractor');
    view.id = viewName;

    return view;
  }

  // create the Other view
  // TODO: Uncomment when needed
  /*public createOtherView(): ViewInfo {
    const viewName = "Other"
    const costTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    const keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    const columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
      //FieldPath.nameof<EstimateItem>("total")
    ];

    const sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    //const conditionIsTrue = [
      //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
    //];

    const conditionIsNonZero = [
        this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost"))
    ];

    const columns = this.createColumns(columnFieldNames, viewName);

    const sorts = this.createSorts(sortFieldNames);

    let conditions: ViewConditionInfo[] = [];

    //if (conditionIsTrue && conditionIsTrue.length) {
    //  conditions = conditions.concat(this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true));
    //}

    if (conditionIsNonZero && conditionIsNonZero.length) {
      conditions = conditions.concat(this.createSimpleConditions(conditionIsNonZero, ConditionCriteria.NotEqualTo, 0));
    }

    const view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.other');
    view.id = viewName;

    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }*/

  // create the Unit Costs view
  public createUnitCostsView(): ViewInfo {
    const viewName = "Unit Costs"
    const laborCostTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    const equipmentCostTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    const materialCostTypeCode: string = this.matCostType ? this.matCostType.code : "";
    const subcontractorCostTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    const otherCostTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    const keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    const columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      FieldPath.nameof<EstimateItem>("totalUnitCost"),
      FieldPath.nameof<EstimateItem>("total")
    ];

    const sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    //let conditionIsTrue = [
    //];

    const columns = this.createColumns(columnFieldNames, viewName);

    const sorts = this.createSorts(sortFieldNames);

    const conditions = [];//this.createNonZeroConditions(conditionIsTrue);

    const view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.unitPrices');
    view.id = viewName;

    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }

  // create the takeoff view
  public createTakeoffView(): ViewInfo {
    const viewName = "Takeoff";
    const laborCostTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    const equipmentCostTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    const materialCostTypeCode: string = this.matCostType ? this.matCostType.code : "";
    const subcontractorCostTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    const otherCostTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    const keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    const columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),

      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("conversionUnit")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("quantity")), // hours
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("code")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("rate")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("total")),

      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("conversionUnit")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("quantity")), // hours
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("total")),

      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("rate")), // material price
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("unit")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("conversion")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("quantityAdjustment")), //  waste
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("quantityAdjusted")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("total")),

      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("conversionUnit")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("quantity")), // hours
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("code")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("rate")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("total")),

      this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("total")),
      FieldPath.nameof<EstimateItem>("totalUnitCost"),
      FieldPath.nameof<EstimateItem>("total")
    ];

    const sortFieldNames = [
      // Takeoff view always sorts by the "order" field, which is usually the order items were
      // added to the estimate.  Setting of the order field is something that
      // should be handled by the service, with the correct order be return to the client after items are added,
      // or delivered by SignalR or whatever tech we use..
      // However, since we do not have a service that does these things, at the moment this is being handled on the client.
      // BUT:  all views, every view, is always actually sorted by order at the very end.  That is to say
      // the order field is a final sort in all cases.  This is actually enforced by the ViewTable if you specify
      // the "orderFieldName", which we do.  So in fact, the Takeoff View has no sort specified here
      // because it the order sort will happen already.
      //EstimateItem.nameof("order")
    ];

    //let groupSort = this.createWbsSortWithHeadingTotals(keyWbsTypeCode);
    const extraSorts = this.createSorts(sortFieldNames);

    let sorts = [];
    const groupSorts: ViewSortInfo[] = [];

    let keyWbsType = this.keyWbsType;
    while (keyWbsType) {
      const fieldNameCode = this.makeWbsFieldName(keyWbsType.code, FieldPath.nameof<WbsItem>("code"));
      const fieldInfo = this.findField(fieldNameCode);
      groupSorts.push(this.createWbsSortWithHeadingTotals(fieldInfo));
      keyWbsType = keyWbsType.parentWbsType;
    }

    groupSorts.reverse();

    groupSorts.forEach(sort => sorts.push(sort));
    extraSorts.forEach(sort => sorts.push(sort));

    // Column lengths must match
    const columns = this.createColumns(columnFieldNames, viewName, TypeId.EstimateItem);

    sorts = this.createSorts(sortFieldNames);
    const conditions = [];//this.createNonZeroConditions(conditionNonZeroFieldNames);

    const view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.takeoff');
    view.id = ViewInfoKeys.Takeoff;
    view.key = ViewInfoKeys.Takeoff;
    view.sortsNotUserChangeable = true;
    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }

  // create the All Details view
  public createAllDetailsView(): ViewInfo {
    const viewName = "All Details";
    const laborCostTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    const equipmentCostTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    const materialCostTypeCode: string = this.matCostType ? this.matCostType.code : "";
    const subcontractorCostTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    const otherCostTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    const keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    const columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),

      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("conversionUnit")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("quantity")), // hours
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("code")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("rate")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("total")),

      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("rate")), // material price
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("unit")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("conversion")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("quantityAdjustment")), //  waste
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("quantityAdjusted")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("total")),

      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("conversionUnit")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("quantity")), // hours
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("total")),

      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("conversionByUnit")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("conversionUnit")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("quantity")), // hours
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("code")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("rate")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("total")),

      this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("total")),
      FieldPath.nameof<EstimateItem>("totalUnitCost"),
      FieldPath.nameof<EstimateItem>("total")
    ];

    const sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    const columns = this.createColumns(columnFieldNames, viewName);

    const sorts = this.createSorts(sortFieldNames);

    const conditions = [];

    const view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.allDetails');
    view.id = viewName;

    return view;
  }

  // create the Incomplete Items view
  public createIncompleteItemsView(): ViewInfo {

    const viewName = "Incomplete Takeoff"
    const laborCostTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    const equipmentCostTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    const materialCostTypeCode: string = this.matCostType ? this.matCostType.code : "";
    const subcontractorCostTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    const otherCostTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    const keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    const columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      //FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),

      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("total")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("total")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("total")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("total")),
      this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("total")),
      FieldPath.nameof<EstimateItem>("totalUnitCost"),
      FieldPath.nameof<EstimateItem>("total")
    ];

    const sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    const conditionZeroFieldNames = [
      FieldPath.nameof<EstimateItem>("takeoffQuantity")
    ];

    const columns = this.createColumns(columnFieldNames, viewName);

    const sorts = this.createSorts(sortFieldNames);

    const conditions = this.createSimpleConditions(conditionZeroFieldNames, ConditionCriteria.EqualTo, 0);

    const view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.incompleteTakeoff');
    view.id = viewName;

    return view;
  }

  // create the Incomplete Items view
  // TODO: Uncomment when needed
  /*public createTotalsByHierachyView(): ViewInfo {
    const viewName = "Totals By Hierarchy"
    const laborCostTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    const equipmentCostTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    const materialCostTypeCode: string = this.matCostType ? this.matCostType.code : "";
    const subcontractorCostTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    const otherCostTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    const keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    const columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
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

    const sortFieldNames = [
      // this is the final sort, after we generat the hierachical sort
      FieldPath.nameof<EstimateItem>("code")
    ];

    //let conditionNonZeroFieldNames = [
    //    FieldPath.nameof<EstimateItem>("takeoffQuantity")
    //];

    const columns = this.createColumns(columnFieldNames, viewName);

    const groupSorts = [];
    const extraSorts = this.createSorts(sortFieldNames);
    const conditions = [];

    let keyWbsType = this.keyWbsType;
    while (keyWbsType) {
      const fieldNameCode = this.makeWbsFieldName(keyWbsType.code, FieldPath.nameof<WbsItem>("code"));
      const fieldInfo = this.findField(fieldNameCode);
      groupSorts.push(this.createWbsSortWithHeadingTotals(fieldInfo));
      keyWbsType = keyWbsType.parentWbsType;
    }

    groupSorts.reverse();

    const sorts = [...groupSorts, ...extraSorts];

    const view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.labor');
    view.id = viewName;

    console.log(JSON.stringify(view));
    return view;
  }*/

  public createLedgerTotalsPageView(): ViewInfo {
    const viewName = "Totals Page - Ledger"

    const columnFieldNames = [
      FieldPath.nameof<TotalsPageRowItem>("calcType"),
      FieldPath.nameof<TotalsPageRowItem>("value"),
      FieldPath.nameof<TotalsPageRowItem>("name"),
      FieldPath.nameof<TotalsPageRowItem>("calculatedTotals") + "." + FieldPath.nameof<TotalsPageItemCalculatedValue>("total"),
      FieldPath.nameof<TotalsPageRowItem>("calculatedTotals") + "." + FieldPath.nameof<TotalsPageItemCalculatedValue>("quantity"),
      FieldPath.nameof<TotalsPageRowItem>("tag"),
    ];

    const columns = this.createColumns(columnFieldNames, viewName, TypeId.TotalsPageRowItem);

    const sorts = [];

    const conditions = [];

    const view = new ViewInfo(TypeId.TotalsPageRowItem, viewName, FieldPath.nameof<TotalsPageRowItem>("name"), undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.totalsPageLedger');
    view.id = ViewInfoKeys.TotalsPageLedger;
    view.key = ViewInfoKeys.TotalsPageLedger;
    return view;
  }

  public createTabularTotalsPageView(): ViewInfo {
    const viewName = "Totals Page - Tabular"
    const totalFieldName = FieldPath.nameof<TotalsPageItemCalculatedValue>("total");
    const columnFieldNames = [
      FieldPath.nameof<TotalsPageRowItem>("calcType"),
      FieldPath.nameof<TotalsPageRowItem>("value"),
      FieldPath.nameof<TotalsPageRowItem>("name"),
    ];

    for (let costType of this.costTypes){
      columnFieldNames.push(TotalsPageRowItem.nameof("calculatedTotalsByCostTypeCode") + "." + costType.code + "." + totalFieldName);
    }

    columnFieldNames.push(FieldPath.nameof<TotalsPageRowItem>("calculatedTotals") + "." + totalFieldName);

    const columns = this.createColumns(columnFieldNames, viewName, TypeId.TotalsPageRowItem);

    const sorts = [];

    const conditions = [];

    const view = new ViewInfo(TypeId.TotalsPageRowItem, viewName, FieldPath.nameof<TotalsPageRowItem>("name"), undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.totalsPageTabular');
    view.id = ViewInfoKeys.TotalsPage;
    view.key = ViewInfoKeys.TotalsPage;

    const costTypeFieldPath = FieldPath.nameof<TotalsPageRowItem>("calculatedTotalsByCostTypeCode") + ".*." + FieldPath.nameof<TotalsPageItemCalculatedValue>("total");
    const totalFieldPath = FieldPath.nameof<TotalsPageRowItem>("calculatedTotals") + "." + FieldPath.nameof<TotalsPageItemCalculatedValue>("total");
    const typeFieldPath = FieldPath.nameof<TotalsPageRowItem>("type");

    view.rowFormattingRules = [
      { conditions: [new ViewConditionInfo(TypeId.TotalsPageRowItem, typeFieldPath, "", DataType.Number, ConditionCriteria.EqualTo, TotalsPageRowItemType.TabularPercentOfNetCosts)],
        format: "P1:Z-",
        matchColumnFieldNames: [costTypeFieldPath, totalFieldPath]
      },
      { conditions: [new ViewConditionInfo(TypeId.TotalsPageRowItem, typeFieldPath, "", DataType.Number, ConditionCriteria.EqualTo, TotalsPageRowItemType.TabularPercentOfGrandCosts)],
        format: "P1:Z-",
        matchColumnFieldNames: [costTypeFieldPath, totalFieldPath]
      },
      { conditions: [new ViewConditionInfo(TypeId.TotalsPageRowItem, typeFieldPath, "", DataType.Number, ConditionCriteria.EqualTo, TotalsPageRowItemType.TabularNetCostsPerUnit)],
        format: "N2:Z-",
        matchColumnFieldNames: [costTypeFieldPath, totalFieldPath]
      },
      { conditions: [new ViewConditionInfo(TypeId.TotalsPageRowItem, typeFieldPath, "", DataType.Number, ConditionCriteria.EqualTo, TotalsPageRowItemType.TabularGrandCostsPerUnit)],
        format: "N2:Z-",
        matchColumnFieldNames: [costTypeFieldPath, totalFieldPath]
      },
      { conditions: [new ViewConditionInfo(TypeId.TotalsPageRowItem, typeFieldPath, "", DataType.Number, ConditionCriteria.EqualTo, TotalsPageRowItemType.TabularHours)],
        format: "N0:Z-",
        matchColumnFieldNames: [costTypeFieldPath, totalFieldPath]
      }
    ];

    return view;
  }

  // create the wbs view
  public createWbsItemView(): ViewInfo {
    const viewName = "Wbs items Estimate settings"

    const columnFieldNames = [
      FieldPath.makeObjectPath(FieldPath.nameof<WbsItem>("wbsType"), FieldPath.nameof<WbsType>("name")),
      FieldPath.nameof<WbsItem>("isAlternateActive"),
      FieldPath.nameof<WbsItem>("isAlternateChildrenExclusive"),
      FieldPath.nameof<WbsItem>("code"),
      FieldPath.nameof<WbsItem>("name"),
      FieldPath.nameof<WbsItem>("quantity"),
      FieldPath.nameof<WbsItem>("unit"),
      FieldPath.nameof<WbsItem>("keyQuantityType"),
      FieldPath.nameof<WbsItem>("unitCost"),
      FieldPath.nameof<WbsItem>("total"),
    ];

    const sortFieldNames = [
      FieldPath.nameof<WbsItem>("order"),
    ];

    const columns = this.createColumns(columnFieldNames, viewName, WbsItem.typeId);

    const column = columns.find(c => c.fieldName == FieldPath.nameof<WbsItem>("keyQuantityType"));
    if (column) {
      column.hidden = true;
    } // unhide later if needed

    const sorts = this.createSorts(sortFieldNames, WbsItem.typeId);

    let conditions: ViewConditionInfo[] = [];


    const view = new ViewInfo(WbsItem.typeId, viewName, FieldPath.nameof<WbsItem>("name"), undefined, columns, sorts, conditions);
    view.viewRecTypeId = WbsItem.typeId;
    view.key = ViewInfoKeys.WbsItems;
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.wbsItem');
    view.id = viewName;

    return view;
  }

  public createTotalsByWbsView(includeKeyQuantityType: boolean, wbsHierarchy: WbsHierarchy, wbsTypeSingle?: WbsType): ViewInfo {
    const viewName = this.translation.translate('estimates.views.twineViews.itemTotalsByWbsNameTemplate', { wbsName: (wbsTypeSingle ? (wbsHierarchy.name + ": " + wbsTypeSingle.name) : wbsHierarchy.name)});
    const columnFieldNames = [
      FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),
      FieldPath.nameof<EstimateItem>("keyQuantityType"),
      FieldPath.nameof<EstimateItem>("totalUnitCost"),
      FieldPath.nameof<EstimateItem>("total")
    ];

    const sortFieldNames = [
      // this is the final sort, after we generat the hierachical sort
      FieldPath.nameof<EstimateItem>("code")
    ];

    if ( ! includeKeyQuantityType) {
      const index = columnFieldNames.indexOf(FieldPath.nameof<EstimateItem>("keyQuantityType"));
      if (index >= 0) {
        columnFieldNames.removeAtIndex(index);
      }
    }

    const columns = this.createColumns(columnFieldNames, viewName);

    const groupSorts = [];
    const extraSorts = this.createSorts(sortFieldNames);
    const conditions = [];

    wbsHierarchy.wbsTypes.forEach(wbsType => {
      if ( ! wbsTypeSingle || wbsTypeSingle === wbsType) {
        const hasCodes = wbsType.wbsItems.some(wi => !!wi.code);
        const hasNames = wbsType.wbsItems.some(wi => !!wi.name);
        let fieldName: string;
        if ( ! hasCodes && hasNames) {
          fieldName = this.makeWbsFieldName(wbsType.code, FieldPath.nameof<WbsItem>("name"));
        } else {
          fieldName = this.makeWbsFieldName(wbsType.code, FieldPath.nameof<WbsItem>("code"));
        }

        const fieldInfo = this.findField(fieldName);

        groupSorts.push(this.createWbsSortWithHeadingTotals(fieldInfo));
      }
    });

    const sorts = [...groupSorts, ...extraSorts];

    const view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = viewName;

    // kkep this in sync with isTotalsByWbsView
    view.id = (wbsTypeSingle ? (wbsHierarchy.code + ":" + wbsTypeSingle.code) : wbsHierarchy.code);
    view.key = ViewInfoKeys.ItemTotalsByWbs;

    //console.log(JSON.stringify(view));
    return view;
  }

  public isTotalsByWbsView(viewInfo: ViewInfo, wbsHierarchy: WbsHierarchy, wbsTypeSingle?: WbsType): boolean {
    if (viewInfo.id === (wbsTypeSingle ? (wbsHierarchy.code + ":" + wbsTypeSingle.code) : wbsHierarchy.code)) {
      return viewInfo.key === ViewInfoKeys.ItemTotalsByWbs;
    }

    return false;
  }

  // temp hack;
  getViewByName(name: string): ViewInfo {

    const entry = this.namedViews.find(e => e.name === name);
    if (entry && entry.creator) {
      return entry.creator();
    }

    return undefined;
  }

  // temp hack;
  getViewNames(): string[] {
    return this.namedViews.map(e => e.name);
  }

  private initializeNamedViewsMap() {
    let view = this.createTakeoffView();
    //added below line since the method gets called in two more places and the view details are getting inserted each time. This leads to multiple records of same view.
    // View names are localized. Should use Ids (English names) instead?
    this.namedViews = [];
    if (view) {
      this.namedViews.push({ name: view.name, creator: () => this.createTakeoffView() });
    }

    view = this.createAllDetailsView();
    if (view) {
      this.namedViews.push({ name: view.name, creator: () => this.createAllDetailsView() });
    }

    view = this.createLaborView();
    if (view) {
      this.namedViews.push({ name: view.name, creator: () => this.createLaborView() });
    }

    view = this.createMaterialView();
    if (view) {
      this.namedViews.push({ name: view.name, creator: () => this.createMaterialView() });
    }

    view = this.createEquipmentView();
    if (view) {
      this.namedViews.push({ name: view.name, creator: () => this.createEquipmentView() });
    }

    view = this.createSubcontractorView();
    if (view) {
      this.namedViews.push({ name: view.name, creator: () => this.createSubcontractorView() });
    }

    // Uncomment If needed
    // view = this.createOtherView();
    // if (view)
    //   this.namedViews.push({ name: view.name, creator: () => { return this.createOtherView() } });

    view = this.createIncompleteItemsView();
    if (view) {
      this.namedViews.push({ name: view.name, creator: () => this.createIncompleteItemsView() });
    }

    view = this.createUnitCostsView();
    if (view) {
      this.namedViews.push({ name: view.name, creator: () => this.createUnitCostsView() });
    }

    view = this.createTabularTotalsPageView();
    if (view) {
      this.namedViews.push({ name: view.name, creator: () => this.createTabularTotalsPageView() });
	  }
	
    view = this.createLedgerTotalsPageView();
    if (view) {
      this.namedViews.push({ name: view.name, creator: () => this.createLedgerTotalsPageView() });
	  }
	
    view = this.createWbsItemView();
    if (view) {
      this.namedViews.push({ name: view.name, creator: () => this.createWbsItemView() });
    }

    // Uncomment If needed
    // view = this.createTotalsByHierachyView();
    // if (view)
    //     this.namedViews.push({ name: view.name, creator: () => { return this.createTotalsByHierachyView() } });
  }
}
