import { ViewInfo, ViewColumnInfo, ViewSortInfo, ViewConditionInfo, ViewInfoKeys, GroupMode, GroupOverrideDescripOrName, ViewInfoType } from "./ViewInfo"
import { ConditionCriteria } from '../field/ConditionInfo';
import { EstimateItem } from '../data/EstimateItem';
import { CostItem } from '../data/CostItem';
import { CostType } from '../data/CostType';
import { WbsItem } from '../data/WbsItem';
import { WbsTypeLike as WbsType } from '../data/WbsLike';
import { FieldPath } from '../field/FieldPath';
import { FieldInfo } from '../field/FieldInfo';
import { DataType } from '../field/DataType';
import { TranslocoService } from "@ngneat/transloco";
import { takeUntil, filter } from "rxjs/operators";
import { Subject } from "rxjs";
import { ViewSortOrGroup } from "../util/ViewSortOrGroup";

export class DefaultTwineViews {
  private descriptionOrNameField = FieldPath.nameof<EstimateItem>("description");
  private laborCostType: CostType;
  private matCostType: CostType;
  private equipCostType: CostType;
  private subsCostType: CostType;
  private otherCostType: CostType;
  private namedViews: { name: string, creator: () => ViewInfo }[] = [];
  private labelOverride: { [fieldName: string]: string; } = {};
  private unsubscribe = new Subject<void>();

  constructor(private translation: TranslocoService, public masterEstimateItemFieldList: FieldInfo[], public costTypes: CostType[], public keyWbsType?: WbsType) {
    if (this.masterEstimateItemFieldList) {
      //console.log(`\tDisplay Name\tInternal Field Name\tWidth\talign\tFormat\t`);
      this.masterEstimateItemFieldList.forEach(fieldInfo => {
        //console.log(`\t${fieldInfo.fieldDisplayName}\t${fieldInfo.fieldName}\t${fieldInfo.width}\t${fieldInfo.align}\t${fieldInfo.format}\t`);
      });
    }

    this.laborCostType = costTypes.firstOrDefault(ct => ct.isLaborCostType);
    this.matCostType = costTypes.firstOrDefault(ct => ct.isMaterialCostType);
    this.equipCostType = costTypes.firstOrDefault(ct => ct.isEquipmentCostType);
    this.subsCostType = costTypes.firstOrDefault(ct => ct.isSubcontractorCostType);
    this.otherCostType = costTypes.firstOrDefault(ct => ct.isOtherCostType);

    // The twine views columns  are created with the label set to the fieldDisplayname (which is the default thing to do for a column)
    // but we want some columns names to be different

    //this.initializeNamedViewsMap();
    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.gotLanguage();
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.gotLanguage();
      });
  }

  gotLanguage() {
    this.initializeNamedViewsMap();
    //Passing translation string as Field display name for ticket - MEPTW-1781
    this.labelOverride[FieldPath.nameof<EstimateItem>("takeoffUnit")] = this.translation.translate('columnLabelOverride.estimateItem.takeoffUnit');
    this.labelOverride[FieldPath.nameof<EstimateItem>("description")] = this.translation.translate('columnLabelOverride.estimateItem.description');
  }

  private findField(fieldName: string): FieldInfo {
    let fieldInfo = this.masterEstimateItemFieldList.firstOrDefault(f => f.fieldName == fieldName);

    if (!fieldInfo) {
      // possible fallback logic here to make a best temp fit?
    }

    return fieldInfo;
  }

  // given a list of fieldNames, make a list of columns, using the master field list
  private createColumns(fieldNames: string[], viewName: string): ViewColumnInfo[] {
    let columns: ViewColumnInfo[] = [];

    // DEBUG: can add fieldNames here that you want to see in the TWINE views while debugging
    let debugColumnFieldNames: string[] = [

      // seeing the ids of items is helpful for debugging all sorts of things!
      //EstimateItem.nameof("id"),
      //EstimateItem.nameof("order"),
    ];

    debugColumnFieldNames.forEach(fieldName => {
      let fieldInfo = this.findField(fieldName);
      if (fieldInfo) {
        let column = new ViewColumnInfo(fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType, fieldInfo.width, fieldInfo.align, fieldInfo.format);
        Object.assign(column, fieldInfo);
        columns.push(column);
      }
    });

    fieldNames.forEach(fieldName => {
      let fieldInfo = this.findField(fieldName);
      if (fieldInfo) {
        let column = new ViewColumnInfo(fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType, fieldInfo.width, fieldInfo.align, fieldInfo.format);
        Object.assign(column, fieldInfo);
        let overrideLabel = this.labelOverride[column.fieldName];
        if (overrideLabel)
          column.label = overrideLabel;

        columns.push(column);
      }
    });

    // Uncomment if to warn when numbers of columns mismatch
    //if (fieldNames.length == columns.length) console.log(`${viewName} created ${columns.length} columns from ${fieldNames.length} names`)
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

    // TODO: fix this in ViewTable, this is just temp
    //let orderSort = new ViewSortInfo(EstimateItem.typeId, EstimateItem.nameof("order"), "Takeoff Order", DataType.Number, GroupMode.None);
    //sorts.push(orderSort);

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
  viewSortOrGroup: ViewSortOrGroup;

  private createWbsSortWithHeadingTotals(wbsType: FieldInfo): ViewSortInfo {
    return this.viewSortOrGroup.createGroupOrSort(wbsType);

    // let sort: ViewSortInfo;
    // let fieldNameCode = this.makeWbsFieldName(wbsTypeCode, FieldPath.nameof<WbsItem>("code"));
    // let fieldNameName = this.makeWbsFieldName(wbsTypeCode, FieldPath.nameof<WbsItem>("name"));
    // let fieldNameWbsItem = this.makeWbsFieldName(wbsTypeCode, undefined);

    // let fieldInfo = this.findField(fieldNameCode);
    // if (fieldInfo) {
    //   let display = "{{" + fieldNameCode + "}} - {{" + fieldNameName + "}}";  // double curly brackets are parsed by FieldUtils.resolveFieldNameCurlyKeys()

    //   sort = new ViewSortInfo(EstimateItem.typeId, fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType, GroupMode.HeadTotals);
    //   sort.groupHeadDescripOrName = new GroupOverrideDescripOrName(this.descriptionOrNameField, DataType.String, display, "Unassigned", fieldNameWbsItem);
    // }

    // return sort;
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
  public createLaborView(): ViewInfo {
    let viewName = "Labor"
    let costTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    let keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    let columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      //FieldPath.nameof<EstimateItem>("code"),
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
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    let conditionIsTrue = [
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
      //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
      //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate"))
    ];

    let columns = this.createColumns(columnFieldNames, viewName);

    let sorts = this.createSorts(sortFieldNames);

    let conditions = this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true);

    let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.labor');
    view.id = viewName;
    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }

  // create the equipment view
  public createEquipmentView(): ViewInfo {
    let viewName = "Equipment";
    let costTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    let keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    let columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      //FieldPath.nameof<EstimateItem>("code"),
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
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    let conditionIsTrue = [
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
      // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
      // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate"))
    ];


    let columns = this.createColumns(columnFieldNames, viewName);

    let sorts = this.createSorts(sortFieldNames);

    let conditions = this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true);

    let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.equipment');
    view.id = viewName;

    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }

  // create the Material view
  public createMaterialView(): ViewInfo {
    let viewName = "Materials"
    let costTypeCode: string = this.matCostType ? this.matCostType.code : "";
    let keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    let columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      //FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),

      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantityAdjustment")), //  waste
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unit")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantity")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("rate")), // material price
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
      //FieldPath.nameof<EstimateItem>("total")
    ];

    let sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    let conditionIsTrue = [
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
      // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")), // test also material price?
      // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("quantityAdjustment"))  // test also material waste?
    ];

    let columns = this.createColumns(columnFieldNames, viewName);

    let sorts = this.createSorts(sortFieldNames);

    let conditions = this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true);

    let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.materials');
    view.id = viewName;

    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }

  // create the Subcontractor view
  public createSubcontractorView(): ViewInfo {
    let viewName = "Subcontractor"
    let costTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    let keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    let columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      //FieldPath.nameof<EstimateItem>("code"),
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
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    let conditionIsTrue = [
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
      // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("conversion")),
      // this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
    ];

    let columns = this.createColumns(columnFieldNames, viewName);

    let sorts = this.createSorts(sortFieldNames);

    let conditions = this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true);

    let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.subcontractor');
    view.id = viewName;

    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }


  // create the Other view
  public createOtherView(): ViewInfo {
    let viewName = "Other"
    let costTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    let keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    let columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("total")),
      //FieldPath.nameof<EstimateItem>("total")
    ];

    let sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    let conditionIsTrue = [
      this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("isCostItemPopulated")),
      //this.makeCostFieldName(costTypeCode, FieldPath.nameof<CostItem>("unitCost")),
    ];

    let columns = this.createColumns(columnFieldNames, viewName);

    let sorts = this.createSorts(sortFieldNames);

    let conditions = this.createSimpleConditions(conditionIsTrue, ConditionCriteria.EqualTo, true);

    let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.other');
    view.id = viewName;

    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }

  // create the Unit Costs view
  public createUnitCostsView(): ViewInfo {
    let viewName = "Unit Costs"
    let laborCostTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    let equipmentCostTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    let materialCostTypeCode: string = this.matCostType ? this.matCostType.code : "";
    let subcontractorCostTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    let otherCostTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    let keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    let columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      //this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("total")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      //this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("total")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      //this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("total")),
      this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      //this.makeCostFieldName(equipmentCostTypeCode, FieldPath.nameof<CostItem>("total")),
      this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      //this.makeCostFieldName(otherCostTypeCode, FieldPath.nameof<CostItem>("total")),
      FieldPath.nameof<EstimateItem>("totalUnitCost"),
      FieldPath.nameof<EstimateItem>("total")
    ];

    let sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    //let conditionIsTrue = [
    //];

    let columns = this.createColumns(columnFieldNames, viewName);

    let sorts = this.createSorts(sortFieldNames);

    let conditions = [];//this.createNonZeroConditions(conditionIsTrue);

    let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.unitPrices');
    view.id = viewName;

    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }

  // create the Unit Prices view
  public createTakeoffView(): ViewInfo {
    let viewName = ViewInfoKeys.Takeoff;
    let laborCostTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    let equipmentCostTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    let materialCostTypeCode: string = this.matCostType ? this.matCostType.code : "";
    let subcontractorCostTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    let otherCostTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    let keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    let columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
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
    let extraSorts = this.createSorts(sortFieldNames);

    let sorts = [];
    let groupSorts: ViewSortInfo[] = [];

    let keyWbsType = this.keyWbsType;
    while (keyWbsType) {
      let fieldNameCode = this.makeWbsFieldName(keyWbsType.code, FieldPath.nameof<WbsItem>("code"));
      let fieldInfo = this.findField(fieldNameCode);
      groupSorts.push(this.createWbsSortWithHeadingTotals(fieldInfo));
      keyWbsType = keyWbsType.parentWbsType;
    }

    groupSorts.reverse();

    groupSorts.forEach(sort => sorts.push(sort));
    extraSorts.forEach(sort => sorts.push(sort));


    let columns = this.createColumns(columnFieldNames, viewName);

    sorts = this.createSorts(sortFieldNames);
    let conditions = [];//this.createNonZeroConditions(conditionNonZeroFieldNames);

    let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.takeoff');
    view.id = viewName;

    view.key = ViewInfoKeys.ItemTakeoff;
    view.sortsNotUserChangeable = true;
    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }

  // create the All Details view
  public createAllDetailsView(): ViewInfo {
    let viewName = "All Details"
    let laborCostTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    let equipmentCostTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    let materialCostTypeCode: string = this.matCostType ? this.matCostType.code : "";
    let subcontractorCostTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    let otherCostTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    let keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    let columnFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code"),
      FieldPath.nameof<EstimateItem>("description"),
      FieldPath.nameof<EstimateItem>("takeoffQuantity"),
      FieldPath.nameof<EstimateItem>("takeoffUnit"),

      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("conversion")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("quantity")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("rate")),
      this.makeCostFieldName(laborCostTypeCode, FieldPath.nameof<CostItem>("total")),

      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("unit")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("quantityAdjustment")), //  waste
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("conversion")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("quantity")),
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("rate")), // material price
      this.makeCostFieldName(materialCostTypeCode, FieldPath.nameof<CostItem>("total")),

      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("conversion")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("unitCost")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("quantity")),
      this.makeCostFieldName(subcontractorCostTypeCode, FieldPath.nameof<CostItem>("total")),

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
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    //let conditionIsTrue = [
    //];

    let columns = this.createColumns(columnFieldNames, viewName);

    let sorts = this.createSorts(sortFieldNames);

    let conditions = [];//this.createNonZeroConditions(conditionNonZeroFieldNames);

    let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.allDetails');
    view.id = viewName;

    return view;
  }

  // create the Incomplete Items view
  public createIncompleteItemsView(): ViewInfo {

    let viewName = "Incomplete Takeoff"
    let laborCostTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    let equipmentCostTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    let materialCostTypeCode: string = this.matCostType ? this.matCostType.code : "";
    let subcontractorCostTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    let otherCostTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    let keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    let columnFieldNames = [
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

    let sortFieldNames = [
      this.makeWbsFieldName(keyWbsTypeCode, FieldPath.nameof<WbsItem>("code")),
      FieldPath.nameof<EstimateItem>("code")
    ];

    let conditionZeroFieldNames = [
      FieldPath.nameof<EstimateItem>("takeoffQuantity")
    ];

    let columns = this.createColumns(columnFieldNames, viewName);

    let sorts = this.createSorts(sortFieldNames);

    let conditions = this.createSimpleConditions(conditionZeroFieldNames, ConditionCriteria.EqualTo, 0);

    let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.incompleteTakeoff');
    view.id = viewName;

    //console.log(JSON.stringify(view.jsonAble()));
    return view;
  }

  // create the Incomplete Items view
  public createTotalsByHierachyView(): ViewInfo {
    let viewName = "Totals By Hierarchy"
    let laborCostTypeCode: string = this.laborCostType ? this.laborCostType.code : "";
    let equipmentCostTypeCode: string = this.equipCostType ? this.equipCostType.code : "";
    let materialCostTypeCode: string = this.matCostType ? this.matCostType.code : "";
    let subcontractorCostTypeCode: string = this.subsCostType ? this.subsCostType.code : "";
    let otherCostTypeCode: string = this.otherCostType ? this.otherCostType.code : "";
    let keyWbsTypeCode: string = this.keyWbsType ? this.keyWbsType.code : "";

    let columnFieldNames = [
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

    let sortFieldNames = [
      // this is the final sort, after we generat the hierachical sort
      FieldPath.nameof<EstimateItem>("code")
    ];

    //let conditionNonZeroFieldNames = [
    //    FieldPath.nameof<EstimateItem>("takeoffQuantity")
    //];

    let columns = this.createColumns(columnFieldNames, viewName);

    let groupSorts = [];
    let extraSorts = this.createSorts(sortFieldNames);
    let conditions = [];

    let keyWbsType = this.keyWbsType;
    while (keyWbsType) {
      let fieldNameCode = this.makeWbsFieldName(keyWbsType.code, FieldPath.nameof<WbsItem>("code"));
      let fieldInfo = this.findField(fieldNameCode);
      groupSorts.push(this.createWbsSortWithHeadingTotals(fieldInfo));
      keyWbsType = keyWbsType.parentWbsType;
    }

    groupSorts.reverse();

    let sorts = [...groupSorts, ...extraSorts];

    let view = new ViewInfo(EstimateItem.typeId, viewName, this.descriptionOrNameField, undefined, columns, sorts, conditions);
    view.type = ViewInfoType.TrimbleSupplied;
    view.name = this.translation.translate('estimates.views.twineViews.labor');
    view.id = viewName;

    console.log(JSON.stringify(view));
    return view;
  }

  // temp hack;
  getViewByName(name: string): ViewInfo {

    let entry = this.namedViews.firstOrDefault(e => e.name == name);
    if (entry && entry.creator)
      return entry.creator();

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
    if (view)
      this.namedViews.push({ name: view.name, creator: () => { return this.createTakeoffView() } });

    view = this.createAllDetailsView();
    if (view)
      this.namedViews.push({ name: view.name, creator: () => { return this.createAllDetailsView() } });

    view = this.createLaborView();
    if (view)
      this.namedViews.push({ name: view.name, creator: () => { return this.createLaborView() } });

    view = this.createMaterialView();
    if (view)
      this.namedViews.push({ name: view.name, creator: () => { return this.createMaterialView() } });

    view = this.createEquipmentView();
    if (view)
      this.namedViews.push({ name: view.name, creator: () => { return this.createEquipmentView() } });

    view = this.createSubcontractorView();
    if (view)
      this.namedViews.push({ name: view.name, creator: () => { return this.createSubcontractorView() } });

    // Uncomment If needed
    // view = this.createOtherView();
    // if (view)
    //   this.namedViews.push({ name: view.name, creator: () => { return this.createOtherView() } });

    view = this.createIncompleteItemsView();
    if (view)
      this.namedViews.push({ name: view.name, creator: () => { return this.createIncompleteItemsView() } });

    view = this.createUnitCostsView();
    if (view)
      this.namedViews.push({ name: view.name, creator: () => { return this.createUnitCostsView() } });

    // Uncomment If needed
    // view = this.createTotalsByHierachyView();
    // if (view)
    //     this.namedViews.push({ name: view.name, creator: () => { return this.createTotalsByHierachyView() } });
  }
}
