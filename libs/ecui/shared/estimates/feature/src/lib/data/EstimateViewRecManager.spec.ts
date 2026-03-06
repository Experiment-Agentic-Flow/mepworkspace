import { Estimate } from './Estimate';
import { EstimateItem, EstimateItemGroupRow, EstimateItemParentFooter } from './EstimateItem';
import { EstimateViewRecManager } from './EstimateViewRecManager';
import { EstimateDataSource } from './EstimateDataSource';
import { TrackableChangeUpdate, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod, ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { EstimatingEntity } from './TwineRec';
import { TotalsPageRowItem } from './totalspagerowitem';
import { TotalsPageItem } from './totalspageitem';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { CostCategory, CostTypeFlags, ConversionUnitKey } from '@hcworkspace/ecui/shared/cost-types/model';
import { ViewRecGroupType, ViewRow, ViewSortInfo, ViewState } from '@hcworkspace/ecui/ui-common';
import { TypeId } from './TypeId';
import { CostItem } from './CostItem';
import { CostType } from './CostType';
import { WbsHierarchy, WbsItem, WbsType } from './wbs-hierarchy-type-item';
import { WbsItemFlags } from './WbsItemFlags';

describe('estimateViewRecManager', () => {
  let estimateViewRecManager = new EstimateViewRecManager(
    undefined,
    EstimateItem.typeId,
    undefined,
    undefined,
    new UndoRedoStack()
  );
  let estimate: Estimate;
  let viewState: ViewState;
  beforeEach(() => {
    estimate = new Estimate('', '');
    EstimateDataSource.buildMockEstimate(estimate, 10);

    viewState = new ViewState();

    estimateViewRecManager = new EstimateViewRecManager(
      undefined,
      EstimateItem.typeId,
      undefined,
      undefined,
      new UndoRedoStack()
    );
    estimateViewRecManager.viewState = viewState;
    estimateViewRecManager.viewRecParent = estimate;
    estimateViewRecManager.estimate = estimate;
    estimateViewRecManager.viewGroupRecFactory = (
      forTotalize: boolean,
      params: any,
      template: object,
      viewRecGroupType?: ViewRecGroupType,
      viewRecGroupData?: object
    ) => EstimateItemGroupRow.factory(forTotalize, params, template, viewRecGroupType, viewRecGroupData);
    estimateViewRecManager.viewGroupRecFactoryParams = estimate;
    estimateViewRecManager.prodUnitTimeOverQuantity = 'productivityUnit.timeOverQuantity';
    estimateViewRecManager.prodUnitQuantityOverTime = 'productivityUnit.quantityOverTime';
    estimateViewRecManager.prodUnitHourText = 'productivityUnit.hourText';
    estimateViewRecManager.prodUnitUnitText = 'productivityUnit.unitText';
  });

  it('should be created', () => {
    expect(estimateViewRecManager).toBeTruthy();
  });

  it('should createBlankItem', () => {
    let blank = estimateViewRecManager.createBlankItem(EstimateItem.typeId);
    expect(blank).toBeTruthy();

    blank = estimateViewRecManager.createBlankItem('junk');
    expect(blank).toBeFalsy();
  });

  it('should resolveToRecsAndField', () => {
    const recs = estimate.estimateItems.getAll();
    const item = recs[0];

    let resolved = estimateViewRecManager.resolveToRecsAndField(item, 'anything', EstimateItem.typeId);
    expect(resolved.viewRecs.length).toBeGreaterThan(0);

    resolved = estimateViewRecManager.resolveToRecsAndField(item, 'anything', 'some-other-typeId');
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

  describe('fieldWasChanged', () => {
    it('should handle normal items', () => {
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

      item = recs.find((i) => i.getCostItemsAsArray().length > 0);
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

    it('should handle combine total items', () => {
      const costType = estimate.costTypes.find((ct) => ct.costCategory === CostCategory.Labor);
      const recs = estimate.estimateItems.getAll();
      let child1 = recs[1];
      let child2 = recs[2];
      let child3 = recs[3];
      let combinetotalItem = new EstimateItemGroupRow(recs[0].estimate, '@testcomb');
      combinetotalItem.groupType = ViewRecGroupType.CombinedTotal;

      combinetotalItem.childItems = [child1, child2, child3];

      estimateViewRecManager.estimateDataAccess = <any>{
        batchUpdateBegin: () => {},
        batchUpdateEnd: () => {},
        updateItem: (
          typeId: string,
          entity: EstimatingEntity,
          changedFieldName: string,
          trackableChangeUpdate: TrackableChangeUpdate,
          changeMethod: ChangeMethod
        ) => {},
      };

      // check estimate item field change
      let resolved = estimateViewRecManager.fieldWasChanged(
        combinetotalItem,
        EstimateItem.nameof('partNumber'),
        '123456',
        ChangeMethod.CellEdit
      );
      expect(child1.partNumber).toBe('123456');
      expect(child2.partNumber).toBe('123456');
      expect(child3.partNumber).toBe('123456');
      expect(combinetotalItem.partNumber).toBe('123456');

      // check cost item field change
      resolved = estimateViewRecManager.fieldWasChanged(
        combinetotalItem,
        EstimateItem.composeCostItemFieldName(costType, 'conversion'),
        777,
        ChangeMethod.CellEdit
      );
      expect(child1.costItemsByCode[costType.code].conversion).toBe(777);
      expect(child2.costItemsByCode[costType.code].conversion).toBe(777);
      expect(child3.costItemsByCode[costType.code].conversion).toBe(777);
      expect(combinetotalItem.costItemsByCode[costType.code].conversion).toBe(777);

      let wbsType = estimate.wbsTypes.getAll().last();
      let wbsItem = wbsType.wbsItems.getAll()[0];
      // check cost item field change
      resolved = estimateViewRecManager.fieldWasChanged(
        combinetotalItem,
        EstimateItem.composeWbsItemFieldName(wbsType, 'name'),
        wbsItem,
        ChangeMethod.CellPaste
      );
      expect(child1.wbsItemsByCode[wbsType.code].name).toBe(wbsItem.name);
      expect(child2.wbsItemsByCode[wbsType.code].name).toBe(wbsItem.name);
      expect(child3.wbsItemsByCode[wbsType.code].name).toBe(wbsItem.name);
      expect(combinetotalItem.wbsItemsByCode[wbsType.code].name).toBe(wbsItem.name);
    });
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

    [ChangeType.Add, ChangeType.Update, ChangeType.Delete].forEach((ct) => {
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

    const spyCalculateTotalsPage = spyOn(estimateViewRecManager, 'calculateTotalsPage');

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

  it('loadCombineItemsGrossTotals', () => {
    const item1 = new EstimateItem(estimateViewRecManager.estimate, 'ei1');
    const combineTotalItem = new EstimateItemGroupRow(estimateViewRecManager.estimate, 'ei2');
    const child1 = new EstimateItem(estimateViewRecManager.estimate, 'ei3');
    const child2 = new EstimateItem(estimateViewRecManager.estimate, 'ei4');
    const item5 = new EstimateItem(estimateViewRecManager.estimate, 'ei5');

    combineTotalItem.takeoffQuantity = 10;
    combineTotalItem.takeoffQuantityAdjusted = 10;

    let costType = estimate.costTypes.find((ct) => ct.costCategory === CostCategory.Labor);
    let costItem1 = new CostItem(estimate, '1');
    costItem1.costType = costType;

    child1.costItemsByCode[costItem1.costType.code] = costItem1;
    costItem1.total = 100;
    costItem1.grossTotal = 100;
    child1.total = 100;
    child1.grossTotal = 100;

    let costItem2 = new CostItem(estimate, '2');
    costItem2.costType = costType;

    child2.costItemsByCode[costItem2.costType.code] = costItem2;
    costItem2.total = 200;
    costItem2.grossTotal = 200;
    child2.total = 200;
    child2.grossTotal = 200;

    let costItemCombineItem = new CostItem(estimate, '3');
    costItemCombineItem.total = 300;
    costItemCombineItem.grossTotal = 0;
    costItemCombineItem.costType = estimate.costTypes.find((ct) => ct.costCategory === CostCategory.Labor);
    combineTotalItem.costItemsByCode[costItem2.costType.code] = costItemCombineItem;

    combineTotalItem.total = 300;
    combineTotalItem.grossTotal = 0;

    combineTotalItem.groupType = ViewRecGroupType.CombinedTotal;

    const rows = [item1, combineTotalItem, item5].map((item) => new ViewRow(item));
    combineTotalItem.childItems = [child1, child2];

    rows[1].combinedLikeItems = combineTotalItem.childItems.map((child) => new ViewRow(child));

    spyOn(estimateViewRecManager.viewState, 'getRowCount').and.returnValue(rows.length);
    spyOn(estimateViewRecManager.viewState, 'getRowAtIndex').and.callFake((index) => {
      return rows[index];
    });

    const grossFieldNames = [
      EstimateItem.nameof('grossTotal'),
      EstimateItem.composeCostItemFieldName(costType, 'grossTotal'),
    ];

    estimateViewRecManager.loadCombineItemsGrossTotals(
      estimateViewRecManager.estimate,
      estimateViewRecManager.viewState,
      grossFieldNames
    );
    expect(combineTotalItem.grossTotal).toEqual(300);
  });

  it('should test fieldValueFormatter ', () => {
    let dataItemFooter = new EstimateItemParentFooter('1', '2');
    expect(
      estimateViewRecManager.fieldValueFormatter(dataItemFooter, undefined, 'id', DataType.Boolean, '', undefined)
    ).toBe('');
    expect(
      estimateViewRecManager.fieldValueFormatter(dataItemFooter, undefined, 'id', DataType.Number, '', undefined)
    ).toBe('');
    expect(
      estimateViewRecManager.fieldValueFormatter(dataItemFooter, undefined, 'isActive', DataType.String, '', undefined)
    ).toBe('');
    expect(
      estimateViewRecManager.fieldValueFormatter(dataItemFooter, 'hello', 'id', DataType.String, '', undefined)
    ).toBe('hello');

    estimateViewRecManager.descriptionOrNameFieldName = 'description';
    let dataItemGroupRow = new EstimateItemGroupRow('1', '2');
    dataItemGroupRow.level = 0;

    expect(
      estimateViewRecManager.fieldValueFormatter(
        dataItemGroupRow,
        undefined,
        'description',
        DataType.Boolean,
        '',
        undefined
      )
    ).toBe('No');
    expect(
      estimateViewRecManager.fieldValueFormatter(
        dataItemGroupRow,
        undefined,
        'description',
        DataType.String,
        '',
        undefined
      )
    ).toBe('');
    dataItemGroupRow.sorts = [new ViewSortInfo(TypeId.EstimateItem, 'description', 'description', DataType.String)];
    expect(
      estimateViewRecManager.fieldValueFormatter(
        dataItemGroupRow,
        undefined,
        'description',
        DataType.String,
        '',
        undefined
      )
    ).toBe('');

    dataItemGroupRow.sorts = [
      new ViewSortInfo(TypeId.EstimateItem, 'costItemsByCode.Labor.conversionUnit', 'conversionUnit', DataType.String),
    ];
    expect(
      estimateViewRecManager.fieldValueFormatter(
        dataItemGroupRow,
        undefined,
        'description',
        DataType.String,
        '',
        undefined
      )
    ).toBe('');

    expect(
      estimateViewRecManager.fieldValueFormatter(
        dataItemGroupRow,
        ConversionUnitKey.TimePerQty,
        'description',
        DataType.String,
        '',
        undefined
      )
    ).toBe(estimateViewRecManager.prodUnitTimeOverQuantity);

    expect(
      estimateViewRecManager.fieldValueFormatter(
        dataItemGroupRow,
        ConversionUnitKey.QtyPerTime,
        'description',
        DataType.String,
        '',
        undefined
      )
    ).toBe(estimateViewRecManager.prodUnitQuantityOverTime);

    expect(
      estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, undefined, 'id', DataType.Boolean, '', undefined)
    ).toBe('');
    expect(
      estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, undefined, 'id', DataType.String, '', undefined)
    ).toBe('');

    expect(
      estimateViewRecManager.fieldValueFormatter(
        dataItemGroupRow,
        undefined,
        'costItemsByCode.Labor.conversionUnit',
        DataType.String,
        '',
        undefined
      )
    ).toBe('');
    let costItem = new CostItem('1', '2');
    costItem.conversion = 1;
    costItem.costType = new CostType('1', '2', 'Labor', 'Labor');
    costItem.costType.costCategory = CostCategory.Labor;

    dataItemGroupRow.costItemsByCode['Labor'] = costItem;
    expect(
      estimateViewRecManager.fieldValueFormatter(
        dataItemGroupRow,
        ConversionUnitKey.QtyPerTime,
        'costItemsByCode.Labor.conversionUnit',
        DataType.String,
        '',
        undefined
      )
    ).toBe('productivityUnit.unitText/productivityUnit.hourText');

    estimateViewRecManager.totalingFieldNames = [];
    expect(
      estimateViewRecManager.fieldValueFormatter(dataItemGroupRow, undefined, 'id', DataType.Number, '', undefined)
    ).toBe('');

    let dataItem = new EstimateItem('1', '2');
    expect(
      estimateViewRecManager.fieldValueFormatter(dataItem, undefined, 'id', DataType.Number, 'V4:Z+', undefined)
    ).toBe('0');
    expect(estimateViewRecManager.fieldValueFormatter(dataItem, undefined, 'id', DataType.Number, '', undefined)).toBe(
      ''
    );
    expect(estimateViewRecManager.fieldValueFormatter(dataItem, undefined, 'id', DataType.Boolean, '', undefined)).toBe(
      'No'
    );

    dataItem.costItemsByCode['Labor'] = costItem;
    expect(
      estimateViewRecManager.fieldValueFormatter(
        dataItem,
        0,
        'costItemsByCode.Labor.costAdjustmentMethod',
        DataType.Number,
        'V4:Z+',
        undefined
      )
    ).toBe('0');
    expect(
      estimateViewRecManager.fieldValueFormatter(
        dataItem,
        0,
        'costItemsByCode.Labor.conversionUnit',
        DataType.String,
        '',
        undefined
      )
    ).toBe('productivityUnit.hourText/productivityUnit.unitText');

    let wbsItem = new WbsItem('1', '2', '1000', 'GC');
    wbsItem.estimate = new Estimate('1');
    wbsItem.wbsType = new WbsType(wbsItem.estimate, '1', 'Division', 'division');
    wbsItem.wbsType.wbsHierarchy = new WbsHierarchy(wbsItem.estimate, '1', 'BNI', 'BNI');
    wbsItem.wbsType.wbsHierarchy.wbsTypes = [wbsItem.wbsType];
    expect(estimateViewRecManager.fieldValueFormatter(wbsItem, 'GC', 'name', DataType.String, '', undefined)).toBe(
      'GC'
    );

    wbsItem.wbsItemFlags = WbsItemFlags.IsUnassignedWbs;
    expect(estimateViewRecManager.fieldValueFormatter(wbsItem, 'GC', 'name', DataType.String, '', undefined)).toBe(
      'GC'
    );

    wbsItem.estimate.estimateInfo.sections.wbs.alternateWbsTypeIds.push(wbsItem.wbsType.id);
    wbsItem.estimate.estimateInfo.sections.wbs.alternateBaseEstimateName = 'hello';
    expect(
      estimateViewRecManager.fieldValueFormatter(
        wbsItem,
        undefined,
        'isAlternateChildrenExclusive',
        DataType.Boolean,
        '',
        undefined
      )
    ).toBe('');
    expect(
      estimateViewRecManager.fieldValueFormatter(
        wbsItem,
        undefined,
        'isAlternateChildrenExclusive',
        DataType.Boolean,
        '',
        undefined
      )
    ).toBe('');
    expect(estimateViewRecManager.fieldValueFormatter(wbsItem, undefined, 'name', DataType.String, '', undefined)).toBe(
      'hello'
    );
  });

  describe('fieldValueFormatter on combinedTotalItems', () => {
    let dataItemCombinedTotalItem = new EstimateItemGroupRow('1', '2');
    dataItemCombinedTotalItem.groupType = ViewRecGroupType.CombinedTotal;
    let costItem = new CostItem(estimate, '1');
    let costType = new CostType(estimate, '3', 'Labor', 'Labor', CostTypeFlags.HasRate);
    costType.costCategory = CostCategory.Labor;
    costItem.costType = costType;
    costItem.conversion = 1;
    costItem.costCategory = CostCategory.Labor;
    let costItemMaterial = new CostItem(estimate, '2');
    let costTypeMaterial = new CostType(estimate, '3', 'Material', 'Material', CostTypeFlags.HasRate);
    costTypeMaterial.costCategory = CostCategory.Material;
    costItemMaterial.costType = costTypeMaterial;
    costItemMaterial.unit = 'ft';
    costItemMaterial.costCategory = CostCategory.Material;

    dataItemCombinedTotalItem.takeoffUnit = 'LF';
    dataItemCombinedTotalItem.costItemsByCode['Labor'] = costItem;

    let wbsItem = new WbsItem(estimate, 'wbsitemid', 'wbsitemcode', 'wbsitemname');
    let wbsType = new WbsType(estimate, 'wbstypeid', 'UniFormat#3', 'UniFormat#3');
    wbsType.wbsItems.add(wbsItem);
    wbsItem.wbsType = wbsType;

    dataItemCombinedTotalItem.wbsItemsByCode[wbsType.code] = wbsItem;

    it('should test boolean values', () => {
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          true,
          'isTaxable',
          DataType.Boolean,
          '',
          undefined
        )
      ).toBe('');
    });

    it('should test string values', () => {
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          '123',
          'partNumber',
          DataType.String,
          '',
          undefined
        )
      ).toBe('123');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          'LF',
          'takeoffUnit',
          DataType.String,
          '',
          undefined
        )
      ).toBe('LF');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          'pipe',
          'description',
          DataType.String,
          '',
          undefined
        )
      ).toBe('pipe');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          'ABC',
          'code',
          DataType.String,
          '',
          undefined
        )
      ).toBe('ABC');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          'no',
          'notRealFieldName',
          DataType.String,
          '',
          undefined
        )
      ).toBe('');

      const hourText = 'productivityUnit.hourText'; // won't get translated, will return the key
      const conversionUnit = hourText + '/' + dataItemCombinedTotalItem.takeoffUnit;
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          ConversionUnitKey.TimePerQty,
          EstimateItem.composeCostItemFieldName(costType, 'conversionUnit'),
          DataType.String,
          '',
          undefined
        )
      ).toBe(conversionUnit);

      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          'wbsitemname',
          EstimateItem.composeWbsItemFieldName(wbsType, 'name'),
          DataType.String,
          '',
          undefined
        )
      ).toBe('wbsitemname');

      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          'ft',
          EstimateItem.composeCostItemFieldName(costTypeMaterial, 'unit'),
          DataType.String,
          '',
          undefined
        )
      ).toBe('ft');
    });

    it('should test number values', () => {
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          10,
          EstimateItem.composeCostItemFieldName(costType, 'conversion'),
          DataType.Number,
          '',
          undefined
        )
      ).toBe('10');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          10,
          EstimateItem.composeCostItemFieldName(costType, 'conversionAdjusted'),
          DataType.Number,
          '',
          undefined
        )
      ).toBe('10');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          10,
          EstimateItem.composeCostItemFieldName(costType, 'conversionByUnit'),
          DataType.Number,
          '',
          undefined
        )
      ).toBe('10');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          10,
          EstimateItem.composeCostItemFieldName(costType, 'rate'),
          DataType.Number,
          '',
          undefined
        )
      ).toBe('10');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          10,
          EstimateItem.composeCostItemFieldName(costType, 'unitCost'),
          DataType.Number,
          '',
          undefined
        )
      ).toBe('10');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          10,
          EstimateItem.composeCostItemFieldName(costType, 'unitCostAdjusted'),
          DataType.Number,
          '',
          undefined
        )
      ).toBe('10');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          10,
          EstimateItem.composeCostItemFieldName(costType, 'conversionByUnit'),
          DataType.Number,
          '',
          undefined
        )
      ).toBe('10');

      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          10,
          EstimateItem.composeCostItemFieldName(costTypeMaterial, 'quantity'),
          DataType.Number,
          '',
          undefined
        )
      ).toBe('10');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          10,
          EstimateItem.composeCostItemFieldName(costTypeMaterial, 'quantityAdjusted'),
          DataType.Number,
          '',
          undefined
        )
      ).toBe('10');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          10,
          EstimateItem.composeCostItemFieldName(costTypeMaterial, 'quantityAdjustment'),
          DataType.Number,
          '',
          undefined
        )
      ).toBe('10');

      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemCombinedTotalItem,
          10,
          EstimateItem.composeCostItemFieldName(costType, 'notRealFieldName' as keyof CostItem),
          DataType.Number,
          '',
          undefined
        )
      ).toBe('');
    });
  });

  it('Coverage', () => {
    const recs = estimate.estimateItems.getAll();
    const ei = recs.find((i) => i.getCostItemsAsArray().length > 0);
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

  it('destroy should unsubscribe totals page engine resources', () => {
    const totalsPageEngineSub = jasmine.createSpyObj('Subscription', ['unsubscribe']);

    (estimateViewRecManager as any).totalsPageEngineSub = totalsPageEngineSub;

    estimateViewRecManager.destroy();

    expect(totalsPageEngineSub.unsubscribe).toHaveBeenCalledTimes(1);
    expect((estimateViewRecManager as any).totalsPageEngineSub).toBeUndefined();
    expect(() => estimateViewRecManager.destroy()).not.toThrow();
  });
});
