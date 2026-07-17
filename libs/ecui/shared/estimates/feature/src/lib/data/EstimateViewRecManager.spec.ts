import { Estimate } from './estimate';
import { EstimateItem, EstimateItemGroupRow, EstimateItemParentFooter } from './estimate-item';
import { EstimateViewRecManager } from './EstimateViewRecManager';
import { EstimateDataSource } from './estimate-data-source';
import { TrackableChangeUpdate, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod, ChangeType } from '@hcworkspace/ecui/utils-common-model';
import { EstimatingEntity } from './estimating-entity';
import { TotalsPageRowItem, TotalsPageRowItemType } from './totals-page-row-item';
import { TotalsPageItem, MarkupCalcType } from './totalspageitem';
import { DataType, ConditionCriteria } from '@hcworkspace/ecui/utils-common-model';
import { CostCategory, CostTypeFlags, ConversionUnitKey } from '@hcworkspace/ecui/shared/cost-types/model';
import { ViewConditionInfo, ViewRecGroupType, ViewRow, ViewSortInfo, ViewState } from '@hcworkspace/ecui/ui-common';
import { TypeId } from './TypeId';
import { CostItem } from './cost-item';
import { CostType } from './cost-type';
import { WbsHierarchy, WbsItem, WbsType } from './wbs-hierarchy-type-item';
import { WbsItemFlags } from './WbsItemFlags';

describe('EstimateViewRecManager', () => {
  let estimateViewRecManager: EstimateViewRecManager;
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

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(estimateViewRecManager).toBeTruthy();
    });
  });

  describe('createBlankItem', () => {
    it('should return an EstimateItem when typeId is EstimateItem.typeId', () => {
      const blank = estimateViewRecManager.createBlankItem(EstimateItem.typeId);
      expect(blank).toBeTruthy();
      expect(blank instanceof EstimateItem).toBe(true);
    });

    it('should return undefined when typeId is unknown', () => {
      const blank = estimateViewRecManager.createBlankItem('junk');
      expect(blank).toBeFalsy();
      expect(blank).toBeUndefined();
    });
  });

  describe('resolveToRecsAndField', () => {
    it('should return the entity in viewRecs when typeId matches', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      const resolved = estimateViewRecManager.resolveToRecsAndField(item, 'anything', EstimateItem.typeId);
      expect(resolved.viewRecs.length).toBeGreaterThan(0);
      expect(resolved.viewRecs[0]).toBe(item);
      expect(resolved.fieldName).toBe('anything');
    });

    it('should return empty viewRecs when typeId does not match', () => {
      const recs = estimate.estimateItems.getAll();
      const item = recs[0];

      const resolved = estimateViewRecManager.resolveToRecsAndField(item, 'anything', 'some-other-typeId');
      expect(resolved.viewRecs.length).toBe(0);
      expect(resolved.fieldName).toBe('anything');
    });
  });

  describe('getViewRecs', () => {
    it('should return all estimate items when viewRecParent is set', () => {
      const recs = estimate.estimateItems.getAll();

      const gotten = estimateViewRecManager.getViewRecs();

      expect(gotten).toBeTruthy();
      expect(gotten.length).toBeGreaterThan(0);
      expect(gotten.length).toBe(recs.length);
    });

    it('should return empty array when viewRecParent is undefined', () => {
      estimateViewRecManager.viewRecParent = undefined;
      const gotten = estimateViewRecManager.getViewRecs();
      expect(gotten).toBeTruthy();
      expect(gotten.length).toBe(0);
    });

    it('should copy field value between items when using fieldValueCopier', () => {
      const recs = estimate.estimateItems.getAll();
      const src = recs[0];
      const dst = recs[1];
      const originalDescription = src.description;
      dst.description = 'different';

      estimateViewRecManager.fieldValueCopier(dst, src, EstimateItem.nameof('description'));

      expect(dst.description).toBe(originalDescription);
    });
  });

  describe('fieldWasChanged', () => {
    it('should return true and trigger recalc when changing a normal field on an EstimateItem', () => {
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

      const resolved = estimateViewRecManager.fieldWasChanged(
        item,
        EstimateItem.nameof('takeoffQuantity'),
        20,
        ChangeMethod.CellEdit
      );
      expect(resolved).toBeTruthy();
      expect(item.takeoffQuantity).toBe(20);

      const resolvedFormula = estimateViewRecManager.fieldWasChanged(
        item,
        EstimateItem.nameof('formulaName'),
        'formula',
        ChangeMethod.CellEdit
      );
      expect(resolvedFormula).toBeTruthy();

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

    it('should propagate field change to all children when changing a CombinedTotal item', () => {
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

  describe('batchChangeBegin', () => {
    it('should handle batched add, update, and delete changes', () => {
      // COVERAGE_ONLY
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
          if (completed) {
            completed(1);
          }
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
  });

  describe('batchChangeEnd', () => {
    it('should suppress calculateTotalsPage calls during batch and invoke it once on final batchEnd', () => {
      estimateViewRecManager.estimateDataAccess = <any>{
        batchUpdateBegin: () => {},
        batchDeleteBegin: () => {},
        batchAddBegin: () => {},
        batchEnd(completed?: (count: number) => void) {
          if (completed) {
            completed(1);
          }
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

      const spyCalculateTotalsPage = jest.spyOn(estimateViewRecManager, 'calculateTotalsPage');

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
  });

  describe('loadCombineItemsGrossTotals', () => {
    it('should sum gross totals from child items into the combined total item', () => {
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

      jest.spyOn(estimateViewRecManager.viewState, 'getRowCount').mockReturnValue(rows.length);
      jest.spyOn(estimateViewRecManager.viewState, 'getRowAtIndex').mockImplementation((index) => {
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
  });

  describe('fieldValueFormatter', () => {
    it('should format field values correctly for footer, group row, EstimateItem, and WbsItem data items', () => {
      let dataItemFooter = new EstimateItemParentFooter('1', '2');
      expect(
        estimateViewRecManager.fieldValueFormatter(dataItemFooter, undefined, 'id', DataType.Boolean, '', undefined)
      ).toBe('');
      expect(
        estimateViewRecManager.fieldValueFormatter(dataItemFooter, undefined, 'id', DataType.Number, '', undefined)
      ).toBe('');
      expect(
        estimateViewRecManager.fieldValueFormatter(
          dataItemFooter,
          undefined,
          'isActive',
          DataType.String,
          '',
          undefined
        )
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
        new ViewSortInfo(
          TypeId.EstimateItem,
          'costItemsByCode.Labor.conversionUnit',
          'conversionUnit',
          DataType.String
        ),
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
      expect(
        estimateViewRecManager.fieldValueFormatter(dataItem, undefined, 'id', DataType.Number, '', undefined)
      ).toBe('');
      expect(
        estimateViewRecManager.fieldValueFormatter(dataItem, undefined, 'id', DataType.Boolean, '', undefined)
      ).toBe('No');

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
      expect(
        estimateViewRecManager.fieldValueFormatter(wbsItem, undefined, 'name', DataType.String, '', undefined)
      ).toBe('hello');
    });

    describe('combined total items', () => {
      let dataItemCombinedTotalItem: EstimateItemGroupRow;
      let costItem: CostItem;
      let costType: CostType;
      let costItemMaterial: CostItem;
      let costTypeMaterial: CostType;
      let wbsItem: WbsItem;
      let wbsType: WbsType;

      beforeEach(() => {
        dataItemCombinedTotalItem = new EstimateItemGroupRow('1', '2');
        dataItemCombinedTotalItem.groupType = ViewRecGroupType.CombinedTotal;
        costType = new CostType(estimate, '3', 'Labor', 'Labor', CostCategory.Labor);
        costItem = new CostItem(estimate, '1');
        costItem.costType = costType;
        costItem.conversion = 1;
        costItem.costCategory = CostCategory.Labor;

        costTypeMaterial = new CostType(estimate, '3', 'Material', 'Material', CostCategory.Material);
        costItemMaterial = new CostItem(estimate, '2');
        costItemMaterial.costType = costTypeMaterial;
        costItemMaterial.unit = 'ft';
        costItemMaterial.costCategory = CostCategory.Material;

        dataItemCombinedTotalItem.takeoffUnit = 'LF';
        dataItemCombinedTotalItem.costItemsByCode['Labor'] = costItem;

        wbsType = new WbsType(estimate, 'wbstypeid', 'UniFormat#3', 'UniFormat#3');
        wbsItem = new WbsItem(estimate, 'wbsitemid', 'wbsitemcode', 'wbsitemname');
        wbsType.wbsItems.add(wbsItem);
        wbsItem.wbsType = wbsType;

        dataItemCombinedTotalItem.wbsItemsByCode[wbsType.code] = wbsItem;
      });

      it('should return empty string for boolean fields when combined total item', () => {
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

      it('should format allowed string fields and blank disallowed ones when combined total item', () => {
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

      it('should format allowed number fields and blank disallowed ones when combined total item', () => {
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

    describe('TotalsPageRowItem', () => {
      const calcTypeField = TotalsPageRowItem.nameof('calcType');
      const totalField = TotalsPageRowItem.totalFieldPath;

      it('should render the markup calc-type text from the valueToTextMap for a markup row', () => {
        const row = new TotalsPageRowItem(new Estimate('1'), 'id');
        row.type = TotalsPageRowItemType.Markup;
        const map = [{ value: MarkupCalcType.Percent, text: 'Percent', translationKey: '' }];

        const text = estimateViewRecManager.fieldValueFormatter(
          row,
          MarkupCalcType.Percent,
          calcTypeField,
          DataType.Number,
          '',
          map
        );

        expect(text).toBe('Percent');
      });

      it('should fall back to value.toString() for a markup row when no valueToTextMap is supplied', () => {
        const row = new TotalsPageRowItem(new Estimate('1'), 'id');
        row.type = TotalsPageRowItemType.Markup;

        const text = estimateViewRecManager.fieldValueFormatter(row, 3, calcTypeField, DataType.Number, '', undefined);

        expect(text).toBe('3');
      });

      it('should render calc-type as blank for a non-markup row', () => {
        const row = new TotalsPageRowItem(new Estimate('1'), 'id');
        row.type = TotalsPageRowItemType.NetCosts;

        const text = estimateViewRecManager.fieldValueFormatter(
          row,
          MarkupCalcType.Percent,
          calcTypeField,
          DataType.Number,
          '',
          undefined
        );

        expect(text).toBe('');
      });

      it('should append the job unit suffix for a per-unit tabular row', () => {
        const est = new Estimate('1');
        est.estimateInfo.sections.jobEstimate.jobUnit = 'sqft';
        const row = new TotalsPageRowItem(est, 'id');
        row.type = TotalsPageRowItemType.TabularNetCostsPerUnit;
        estimateViewRecManager.estimate = est;
        estimateViewRecManager.viewState = { getViewInfo: () => ({ rowFormattingRules: [] }) } as any;

        const text = estimateViewRecManager.fieldValueFormatter(
          row,
          5,
          totalField,
          DataType.Number,
          'N2:Z-',
          undefined
        );

        expect(text).toContain('/ sqft');
      });

      it('should apply a matching rowFormattingRule format over the passed-in format', () => {
        const est = new Estimate('1');
        const row = new TotalsPageRowItem(est, 'id');
        row.type = TotalsPageRowItemType.TabularPercentOfNetCosts;
        estimateViewRecManager.estimate = est;

        const cond = new ViewConditionInfo(
          TypeId.TotalsPageRowItem,
          TotalsPageRowItem.nameof('type'),
          '',
          DataType.Number,
          ConditionCriteria.EqualTo,
          TotalsPageRowItemType.TabularPercentOfNetCosts
        );
        const rule = { conditions: [cond], matchColumnFieldNames: [totalField], format: 'P1:Z-' };
        estimateViewRecManager.viewState = { getViewInfo: () => ({ rowFormattingRules: [rule] }) } as any;

        // passed-in format 'N2:Z-' would render "0.50"; the rule's percent format must win
        const text = estimateViewRecManager.fieldValueFormatter(
          row,
          0.5,
          totalField,
          DataType.Number,
          'N2:Z-',
          undefined
        );

        expect(text).toContain('%');
      });
    });
  });

  describe('rowWasDeleted', () => {
    it('Coverage', () => {
      // COVERAGE_ONLY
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
  });

  describe('destroy', () => {
    it('should unsubscribe totals page engine resources', () => {
      const totalsPageEngineSub = { unsubscribe: jest.fn() } as any;

      (estimateViewRecManager as any).totalsPageEngineSub = totalsPageEngineSub;

      estimateViewRecManager.destroy();

      expect(totalsPageEngineSub.unsubscribe).toHaveBeenCalledTimes(1);
      expect((estimateViewRecManager as any).totalsPageEngineSub).toBeUndefined();
      expect((estimateViewRecManager as any).totalsPageEngine).toBeUndefined();
      expect(() => estimateViewRecManager.destroy()).not.toThrow();
    });
  });
});
