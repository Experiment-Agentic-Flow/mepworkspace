import { Estimate } from './Estimate';
import { EstimateItem, EstimateItemGroupRow, EstimateItemParentFooter } from './EstimateItem';
import { EstimateViewRecManager } from "./EstimateViewRecManager"
import { EstimateDataSource } from './EstimateDataSource';
import { TrackableChangeUpdate, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod, ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { EstimatingEntity } from './TwineRec';
import { TotalsPageRowItem } from './totalspagerowitem';
import { TotalsPageItem } from './totalspageitem';
import { DataType } from  '@hcworkspace/ecui/utils-common-model';
import { ConversionUnitKey, CostCategory } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ViewSortInfo } from '@hcworkspace/ecui/ui-common';
import { TypeId } from './TypeId';
import { CostItem } from './CostItem';
import { CostType } from './CostType';
import { WbsHierarchy, WbsItem, WbsType } from './wbs-hierarchy-type-item';
import { WbsItemFlags } from './WbsItemFlags';

describe('estimateViewRecManager', () => {
  let estimateViewRecManager: EstimateViewRecManager;
  let estimate: Estimate;

  beforeEach(() => {
        estimate = new Estimate("", "");
    EstimateDataSource.buildMockEstimate(estimate, 10);

    estimateViewRecManager = new EstimateViewRecManager(undefined, EstimateItem.typeId, undefined, undefined, new UndoRedoStack());
    estimateViewRecManager.viewRecParent = estimate;
    estimateViewRecManager.estimate = estimate;
    estimateViewRecManager.prodUnitTimeOverQuantity = "productivityUnit.timeOverQuantity";
    estimateViewRecManager.prodUnitQuantityOverTime = "productivityUnit.quantityOverTime";
    estimateViewRecManager.prodUnitHourText = "productivityUnit.hourText";
    estimateViewRecManager.prodUnitUnitText = "productivityUnit.unitText";    
  });

  it('should be created', () => {
    expect(estimateViewRecManager).toBeTruthy();
  });

  it('should createBlankItem', () => {
    let blank = estimateViewRecManager.createBlankItem(EstimateItem.typeId);
    expect(blank).toBeTruthy();

        blank = estimateViewRecManager.createBlankItem("junk");
    expect(blank).toBeFalsy();
  });

  it('should resolveToRecsAndField', () => {
    const recs = estimate.estimateItems.getAll();
    const item = recs[0];

        let resolved = estimateViewRecManager.resolveToRecsAndField(item, "anything", EstimateItem.typeId);
    expect(resolved.viewRecs.length).toBeGreaterThan(0);

        resolved = estimateViewRecManager.resolveToRecsAndField(item, "anything", "some-other-typeId");
    expect(resolved.viewRecs.length).toBe(0);
  });

  it('should getViewRecs', () => {
    const recs = estimate.estimateItems.getAll();

    let gotten = estimateViewRecManager.getViewRecs();

    expect(gotten).toBeTruthy();

    if (gotten) {
      expect(gotten.length).toBeGreaterThan(0);
    }

    estimateViewRecManager.viewRecParent = undefined;
    gotten = estimateViewRecManager.getViewRecs();
    if (gotten) {
      expect(gotten.length).toBe(0);
    }

    //estimateViewRecManager.setViewRecs([]);
    estimateViewRecManager.fieldValueCopier(recs[1], recs[0], EstimateItem.nameof('description'));
  });

  it('should fieldWasChanged', () => {
    const recs = estimate.estimateItems.getAll();
    let item = recs[0];
    estimateViewRecManager.estimateDataAccess = <any>{
      updateItem: (
        typeId: string,
        entity: EstimatingEntity,
        changedFieldName: string,
        trackableChangeUpdate: TrackableChangeUpdate,
        changeMethod: ChangeMethod
      ) => {},
    };
    //estimateViewRecManager.estimateDataAccess.trackableChangeUpdate = new TrackableChangeUpdate('', '', '');
    let resolved = estimateViewRecManager.fieldWasChanged(
      item,
      EstimateItem.nameof('takeoffQuantity'),
      20,
      ChangeMethod.CellEdit
    );
    expect(resolved).toBeTruthy();

    resolved = estimateViewRecManager.fieldWasChanged(
      item,
      EstimateItem.nameof('takeoffQuantity'),
      20,
      ChangeMethod.CellEdit
    );
    expect(resolved).toBeTruthy();

    resolved = estimateViewRecManager.fieldWasChanged(
      item,
      EstimateItem.nameof('takeoffQuantity'),
      20,
      ChangeMethod.CellEdit
    );
    expect(resolved).toBeTruthy();

    resolved = estimateViewRecManager.fieldWasChanged(
      item,
      EstimateItem.nameof('formulaName'),
      'formula',
      ChangeMethod.CellEdit
    );
    expect(resolved).toBeTruthy();

    item = recs.firstOrDefault((i) => i.getCostItemsAsArray().length > 0);
    const wbsType = estimate.wbsTypes.getAll()[0];
    // TODO: Right setup
    if (!wbsType.wbsHierarchy) {
      wbsType.wbsHierarchy = <any>{ wbsTypes: [wbsType] };
    }

    estimateViewRecManager.estimateDataAccess = <any>{
      updateItem: (
        typeId: string,
        entity: EstimatingEntity,
        changedFieldName: string,
        trackableChangeUpdate: TrackableChangeUpdate,
        changeMethod: ChangeMethod
      ) => {},
    };

    let fieldName = EstimateItem.nameof('wbsItemsByCode') + '.' + wbsType.code + '.code';
    estimateViewRecManager.fieldWasChanged(item, fieldName, undefined, ChangeMethod.CellEdit);

    fieldName = EstimateItem.nameof('wbsItemsByCode') + '.' + wbsType.code + '.name';
    estimateViewRecManager.fieldWasChanged(item, fieldName, undefined, ChangeMethod.CellEdit);
  });

  it('batchChange', () => {
    // else path
    [ChangeType.Add, ChangeType.Update, ChangeType.Delete].forEach((ct) => {
      estimateViewRecManager.batchChangeBegin(ct, ChangeMethod.Unknown);
      estimateViewRecManager.batchChangeEnd(ct, ChangeMethod.Unknown, () => {});
    });

    estimateViewRecManager.estimateDataAccess = <any>{
      batchUpdateBegin: () => {},
      batchDeleteBegin: () => {},
      batchAddBegin: () => {},
      batchEnd(completed?: (count: number) => void) {
        if (completed) completed(1);
      },
      batchUpdateEnd(completed?: (count: number) => void) {
        this.batchEnd(completed);
      },
      batchDeleteEnd(completed?: (count: number) => void) {
        this.batchEnd(completed);
      },
      batchAddEnd(completed?: (count: number) => void) {
        this.batchEnd(completed);
      },
    };
    expect(estimateViewRecManager.estimateDataAccess).toBeDefined();

    [ChangeType.Add, ChangeType.Update, ChangeType.Delete].forEach(ct => {
      estimateViewRecManager.batchChangeBegin(ct, ChangeMethod.RowDelete);
      estimateViewRecManager.batchChangeEnd(ct, ChangeMethod.Unknown, () => {});
    });
  });

  it('batchChangeBegin/End should supress calls to calculateTotalsPage inside and then do so on completion', () => {
    estimateViewRecManager.estimateDataAccess = <any>{
      batchUpdateBegin: () => {},
      batchDeleteBegin: () => {},
      batchAddBegin: () => {},
      batchEnd(completed?: (count: number) => void) {
        if (completed) completed(1);
      },
      batchUpdateEnd(completed?: (count: number) => void) {
        this.batchEnd(completed);
      },
      batchDeleteEnd(completed?: (count: number) => void) {
        this.batchEnd(completed);
      },
      batchAddEnd(completed?: (count: number) => void) {
        this.batchEnd(completed);
      },
    };
    
    const spyCalculateTotalsPage = spyOn(estimateViewRecManager, "calculateTotalsPage");

    estimateViewRecManager.batchChangeBegin(ChangeType.Update, ChangeMethod.RowDelete);
    expect(estimateViewRecManager.batchLevel).toBe(1);
    estimateViewRecManager.batchChangeBegin(ChangeType.Update, ChangeMethod.RowDelete);
    expect(estimateViewRecManager.batchLevel).toBe(2);

    estimateViewRecManager.calculateTotalsPageOnBatchEnd = true;

    estimateViewRecManager.batchChangeEnd(ChangeType.Update, ChangeMethod.Unknown, () => {});
    expect(estimateViewRecManager.batchLevel).toBe(1);
    expect(spyCalculateTotalsPage).toHaveBeenCalledTimes(0);
    estimateViewRecManager.batchChangeEnd(ChangeType.Update, ChangeMethod.Unknown, () => {});
    expect(estimateViewRecManager.batchLevel).toBe(0);
    expect(estimateViewRecManager.calculateTotalsPageOnBatchEnd).toBe(false);
    expect(spyCalculateTotalsPage).toHaveBeenCalledTimes(1);
  });

  it('should test fieldValueFormatter ', () => {

    let dataItemFooter = new EstimateItemParentFooter("1", "2");
    expect(estimateViewRecManager.fieldValueFormatter(dataItemFooter, undefined, "id", DataType.Boolean, "", undefined)).toBe("");
    expect(estimateViewRecManager.fieldValueFormatter(dataItemFooter, undefined, "id", DataType.Number, "", undefined)).toBe("");
    expect(estimateViewRecManager.fieldValueFormatter(dataItemFooter, undefined, "isActive", DataType.String, "", undefined)).toBe("");
    expect(estimateViewRecManager.fieldValueFormatter(dataItemFooter, "hello", "id", DataType.String, "", undefined)).toBe("hello");

    estimateViewRecManager.descriptionOrNameFieldName = "description";
    let dataItemGroupRow = new EstimateItemGroupRow("1", "2");
    dataItemGroupRow.level = 0;

    expect(estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, undefined, "description", DataType.Boolean, "", undefined)).toBe("No");
    expect(estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, undefined, "description", DataType.String, "", undefined)).toBe("");
    dataItemGroupRow.sorts = [new ViewSortInfo(TypeId.EstimateItem, "description", "description", DataType.String)];
    expect(estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, undefined, "description", DataType.String, "", undefined)).toBe("");

   
    dataItemGroupRow.sorts = [new ViewSortInfo(TypeId.EstimateItem, "costItemsByCode.Labor.conversionUnit", "conversionUnit", DataType.String)];
    expect(estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, undefined, "description", DataType.String, "", undefined)).toBe("");

    expect(estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, ConversionUnitKey.TimePerQty, "description", DataType.String, "", undefined)).toBe(estimateViewRecManager.prodUnitTimeOverQuantity);    

    expect(estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, ConversionUnitKey.QtyPerTime, "description", DataType.String, "", undefined)).toBe(estimateViewRecManager.prodUnitQuantityOverTime);    

    expect(estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, undefined, "id", DataType.Boolean, "", undefined)).toBe("");
    expect(estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, undefined, "id", DataType.String, "", undefined)).toBe("");

    expect(estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, undefined, "costItemsByCode.Labor.conversionUnit", DataType.String, "", undefined)).toBe("");
    let costItem = new CostItem("1", "2");
    costItem.conversion = 1
    costItem.costType = new CostType("1", "2", "Labor", "Labor");
    costItem.costType.costCategory = CostCategory.Labor;

    dataItemGroupRow.costItemsByCode["Labor"] = costItem;
    expect(estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, ConversionUnitKey.QtyPerTime, "costItemsByCode.Labor.conversionUnit", DataType.String, "", undefined)).toBe("productivityUnit.unitText/productivityUnit.hourText");

    estimateViewRecManager.totalingFieldNames = [];
    expect(estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, undefined, "id", DataType.Number, "", undefined)).toBe("");

    let dataItem = new EstimateItem("1", "2");
    expect(estimateViewRecManager.fieldValueFormatter(dataItem, undefined, "id", DataType.Number, "V4:Z+", undefined)).toBe("0");
    expect(estimateViewRecManager.fieldValueFormatter(dataItem, undefined, "id", DataType.Number, "", undefined)).toBe("");
    expect(estimateViewRecManager.fieldValueFormatter(dataItem, undefined, "id", DataType.Boolean, "", undefined)).toBe("No");

    dataItem.costItemsByCode["Labor"] = costItem;    
    expect(estimateViewRecManager.fieldValueFormatter(dataItem, 0, "costItemsByCode.Labor.costAdjustmentMethod", DataType.Number, "V4:Z+", undefined)).toBe("0");
    expect(estimateViewRecManager.fieldValueFormatter(dataItem, 0, "costItemsByCode.Labor.conversionUnit", DataType.String, "", undefined)).toBe("productivityUnit.hourText/productivityUnit.unitText");

    let wbsItem = new WbsItem("1", "2", "1000", "GC");
    wbsItem.estimate = new Estimate("1");
    wbsItem.wbsType = new WbsType(wbsItem.estimate, "1", "Division", "division");
    wbsItem.wbsType.wbsHierarchy = new WbsHierarchy(wbsItem.estimate, "1", "BNI", "BNI");
    wbsItem.wbsType.wbsHierarchy.wbsTypes = [wbsItem.wbsType];
    expect(estimateViewRecManager.fieldValueFormatter(wbsItem, "GC", "name", DataType.String, "", undefined)).toBe("GC");

    wbsItem.wbsItemFlags = WbsItemFlags.IsUnassignedWbs;
    expect(estimateViewRecManager.fieldValueFormatter(wbsItem, "GC", "name", DataType.String, "", undefined)).toBe("GC");

    wbsItem.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds.push(wbsItem.wbsType.id);
    wbsItem.estimate.estimateInfo.sections.wbs.alternateBaseEstimateName = "hello";
    expect(estimateViewRecManager.fieldValueFormatter(wbsItem, undefined, "isAlternateChildrenExclusive", DataType.Boolean, "", undefined)).toBe("");    
    expect(estimateViewRecManager.fieldValueFormatter(wbsItem, undefined, "isAlternateChildrenExclusive", DataType.Boolean, "", undefined)).toBe("");    
    expect(estimateViewRecManager.fieldValueFormatter(wbsItem, undefined, "name", DataType.String, "", undefined)).toBe("hello");    

  });


  it('Coverage', () => {
    const recs = estimate.estimateItems.getAll();
    const ei = recs.firstOrDefault(i => i.getCostItemsAsArray().length > 0);
    expect(
      estimateViewRecManager.fieldValueFormatter(
        ei,
        'Q/T',
        'costItemsByCode.Labor.conversionUnit',
        DataType.String,
        undefined, 
        undefined
      )
    ).toBeDefined();

    estimateViewRecManager.fieldValueFormatter(ei, 'Q/T', 'any', DataType.Number, undefined, undefined);

    const tpi = new TotalsPageItem(estimate, '1');
    expect(estimateViewRecManager.rowWasDeleted(tpi, ChangeMethod.RowDelete)).toBeTruthy();

    const tpri = new TotalsPageRowItem(estimate, '2');
    tpri.totalsPageItem = tpi;
    expect(estimateViewRecManager.rowWasDeleted(tpri, ChangeMethod.RowDelete)).toBeTruthy();

    tpri.totalsPageItem = undefined;
    estimateViewRecManager.rowWasDeleted(tpri, ChangeMethod.RowDelete);
  });
});
