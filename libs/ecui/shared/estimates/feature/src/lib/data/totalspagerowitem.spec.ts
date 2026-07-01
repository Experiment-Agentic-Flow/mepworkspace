import { TotalsPageRowItem, TotalsPageRowItemType } from './totals-page-row-item';
import { TotalsPageRowItemGroupRow } from './totals-page-row-item-group-row';
import { MarkupCalcType, TotalsPageItem, TotalsPageItemType } from "./totalspageitem";
import { Estimate } from "./estimate";
import { EstimateDataSource } from "./estimate-data-source";
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';

describe('TotalsPageRowItem', () => {
    describe('clone', () => {
        it('should clone', () => {
            let estimate = new Estimate('eid');
            let subject = new TotalsPageRowItem(estimate, 'id');
            subject.type = TotalsPageRowItemType.NetCosts;
            subject.totalsPageItem = new TotalsPageItem(estimate, 'id');
            subject.totalsPageItem.type = TotalsPageItemType.NetCosts;
            let clone = subject.clone();
            expect(clone.isNetCosts).toBeTruthy();
            expect(clone.totalsPageItem.isNetCosts).toBeTruthy();
            expect(clone.estimate).toBe(estimate);
        });
    });

    describe('toJSON', () => {
        it('should toJSON', () => {
            let estimate = new Estimate('eid');
            let subject = new TotalsPageRowItem(estimate, 'id');
            subject.type = TotalsPageRowItemType.NetCosts;
            subject.totalsPageItem = new TotalsPageItem(estimate, 'id');
            subject.totalsPageItem.type = TotalsPageItemType.NetCosts;
            let json = subject.toJSON();

            expect(json['type']).toBe(subject.type);
            expect(json['estimate']).toBeUndefined();
            expect(json['totalsPageItem']).toBeDefined();
            expect(json['totalsPageItem']['type']).toBe(subject.type);            
        });
    });    

    it('Coverage', () => {
      let subject = new TotalsPageRowItem('eid', 'id');

      subject.type = TotalsPageRowItemType.NetCosts;
      expect(subject.isNetCosts).toBeTruthy();
      subject.type = TotalsPageRowItemType.GrandTotal;
      expect(subject.isGrandTotal).toBeTruthy();

      subject.type = TotalsPageRowItemType.Markup;
      subject.calcType = MarkupCalcType.Percent;
      expect(subject.isPercentMarkup).toBeTruthy();
      subject.calcType = MarkupCalcType.PerHour;
      expect(subject.isPerHourMarkup).toBeTruthy();
      subject.calcType = MarkupCalcType.MarginPercent;
      expect(subject.isMarginPercentMarkup).toBeTruthy();

      TotalsPageRowItem.fieldChangeAllowed(undefined, 'name', ChangeMethod.CellEdit);
      ['percent', 'name', 'tag', 'none'].forEach(name => TotalsPageRowItem.fieldChangeAllowed(subject, name, ChangeMethod.CellEdit));
      expect(subject.id).toBe('id');

      TotalsPageRowItem.getFieldValue(undefined, 'name');
      TotalsPageRowItem.getFieldValue(subject, 'name');
      TotalsPageRowItem.setFieldValueTo(subject, 'name', 'new name');

      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);

      const item = new TotalsPageItem(estimate, '1');
      estimate.totalsPageItems.add(item);

      item.type = TotalsPageItemType.Subtotal;
      expect(TotalsPageRowItem.generateFromEstimate(estimate)).toBeDefined();

      item.type = TotalsPageItemType.Markup;
      item.calcType = MarkupCalcType.Percent;
      expect(TotalsPageRowItem.generateFromEstimate(estimate)).toBeDefined();

      item.active = false;
      expect(TotalsPageRowItem.generateFromEstimate(estimate)).toBeDefined();
      expect(TotalsPageRowItemGroupRow.factory(true, estimate, undefined)).toBeDefined();

      let totalsPageRowItem = new TotalsPageRowItem('', '');
      TotalsPageRowItem.fieldChangeAllowed(undefined, 'name', ChangeMethod.CellEdit);
      ['percent', 'name', 'tag', 'none'].forEach(name => TotalsPageRowItem.fieldChangeAllowed(totalsPageRowItem, name, ChangeMethod.CellEdit));
      expect(totalsPageRowItem.id).toBe('');
    });
  });

  describe('constructor', () => {
    it('should initialize with correct id and name when created with estimateId', () => {
      const subject = new TotalsPageRowItem('eid', 'test-id', 'Test Name');

      expect(subject.id).toBe('test-id');
      expect(subject.name).toBe('Test Name');
      expect(subject.percent).toBe(0);
      expect(subject.tag).toBe('');
    });

    it('should initialize with empty string tag and zero percent when no name provided', () => {
      const subject = new TotalsPageRowItem('eid', 'id');

      expect(subject.tag).toBe('');
      expect(subject.percent).toBe(0);
    });
  });

  describe('type getters', () => {
    let subject: TotalsPageRowItem;

    beforeEach(() => {
      subject = new TotalsPageRowItem('eid', 'id');
    });

    it('should return true for isNetCosts and false for others when type is NetCosts', () => {
      subject.type = TotalsPageRowItemType.NetCosts;

      expect(subject.isNetCosts).toBe(true);
      expect(subject.isGrandTotal).toBe(false);
      expect(subject.isMarkup).toBe(false);
      expect(subject.isSubtotal).toBe(false);
      expect(subject.isSpacer).toBe(false);
      expect(subject.isCostTypeTotal).toBe(false);
    });

    it('should return true for isGrandTotal and false for others when type is GrandTotal', () => {
      subject.type = TotalsPageRowItemType.GrandTotal;

      expect(subject.isGrandTotal).toBe(true);
      expect(subject.isNetCosts).toBe(false);
      expect(subject.isMarkup).toBe(false);
    });

    it('should return true for isMarkup and false for others when type is Markup', () => {
      subject.type = TotalsPageRowItemType.Markup;

      expect(subject.isMarkup).toBe(true);
      expect(subject.isNetCosts).toBe(false);
      expect(subject.isSubtotal).toBe(false);
      expect(subject.isSpacer).toBe(false);
    });

    it('should return true for isSubtotal when type is Subtotal', () => {
      subject.type = TotalsPageRowItemType.Subtotal;

      expect(subject.isSubtotal).toBe(true);
      expect(subject.isMarkup).toBe(false);
    });

    it('should return true for isSpacer when type is Spacer', () => {
      subject.type = TotalsPageRowItemType.Spacer;

      expect(subject.isSpacer).toBe(true);
      expect(subject.isMarkup).toBe(false);
    });

    it('should return true for isCostTypeTotal when type is CostType', () => {
      subject.type = TotalsPageRowItemType.LedgerCostType;

      expect(subject.isCostTypeTotal).toBe(true);
      expect(subject.isMarkup).toBe(false);
    });
  });

  describe('markup type getters', () => {
    let subject: TotalsPageRowItem;

    beforeEach(() => {
      subject = new TotalsPageRowItem('eid', 'id');
      subject.type = TotalsPageRowItemType.Markup;
    });

    it('should return true for isPercentMarkup and false for others when calcType is Percent', () => {
      subject.calcType = MarkupCalcType.Percent;

      expect(subject.isPercentMarkup).toBe(true);
      expect(subject.isPerHourMarkup).toBe(false);
      expect(subject.isMarginPercentMarkup).toBe(false);
    });

    it('should return true for isPerHourMarkup and false for others when calcType is PerHour', () => {
      subject.calcType = MarkupCalcType.PerHour;

      expect(subject.isPerHourMarkup).toBe(true);
      expect(subject.isPercentMarkup).toBe(false);
      expect(subject.isMarginPercentMarkup).toBe(false);
    });

    it('should return true for isMarginPercentMarkup and false for others when calcType is MarginPercent', () => {
      subject.calcType = MarkupCalcType.MarginPercent;

      expect(subject.isMarginPercentMarkup).toBe(true);
      expect(subject.isPercentMarkup).toBe(false);
      expect(subject.isPerHourMarkup).toBe(false);
    });

    it('should return false for all markup type getters when type is not Markup', () => {
      subject.type = TotalsPageRowItemType.Subtotal;
      subject.calcType = MarkupCalcType.Percent;

      expect(subject.isPercentMarkup).toBe(false);
      expect(subject.isPerHourMarkup).toBe(false);
      expect(subject.isMarginPercentMarkup).toBe(false);
    });
  });

  describe('name property', () => {
    it('should store and return name directly when totalsPageItem is not set', () => {
      const subject = new TotalsPageRowItem('eid', 'id');
      subject.name = 'Direct Name';

      expect(subject.name).toBe('Direct Name');
    });

    it('should delegate name reads and writes to totalsPageItem when totalsPageItem is set', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new TotalsPageRowItem(estimate, 'id');
      const item = new TotalsPageItem(estimate, '1');
      item.name = 'Item Name';
      subject.totalsPageItem = item;

      expect(subject.name).toBe('Item Name');

      subject.name = 'Updated Name';

      expect(subject.name).toBe('Updated Name');
      expect(item.name).toBe('Updated Name');
    });
  });

  describe('tag property', () => {
    it('should store and return tag directly when totalsPageItem is not set', () => {
      const subject = new TotalsPageRowItem('eid', 'id');
      subject.tag = 'my-tag';

      expect(subject.tag).toBe('my-tag');
    });

    it('should delegate tag reads and writes to totalsPageItem when totalsPageItem is set', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new TotalsPageRowItem(estimate, 'id');
      const item = new TotalsPageItem(estimate, '1');
      item.tag = 'item-tag';
      subject.totalsPageItem = item;

      expect(subject.tag).toBe('item-tag');

      subject.tag = 'new-tag';

      expect(subject.tag).toBe('new-tag');
      expect(item.tag).toBe('new-tag');
    });
  });

  describe('value property', () => {
    it('should store and return value directly when totalsPageItem is not set', () => {
      const subject = new TotalsPageRowItem('eid', 'id');
      subject.value = 42;

      expect(subject.value).toBe(42);
    });

    it('should delegate value reads and writes to totalsPageItem when totalsPageItem is set', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new TotalsPageRowItem(estimate, 'id');
      const item = new TotalsPageItem(estimate, '1');
      item.value = 100;
      subject.totalsPageItem = item;

      expect(subject.value).toBe(100);

      subject.value = 200;

      expect(subject.value).toBe(200);
      expect(item.value).toBe(200);
    });
  });

  describe('percent property', () => {
    it('should return 0 when totalsPageItem is not set', () => {
      const subject = new TotalsPageRowItem('eid', 'id');

      expect(subject.percent).toBe(0);
    });

    it('should return totalsPageItem.value when totalsPageItem is a percent markup', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new TotalsPageRowItem(estimate, 'id');
      const item = new TotalsPageItem(estimate, '1');
      item.type = TotalsPageItemType.Markup;
      item.calcType = MarkupCalcType.Percent;
      item.value = 15;
      subject.totalsPageItem = item;

      expect(subject.percent).toBe(15);

      subject.percent = 25;
      expect(subject.percent).toBe(25);
      expect(item.value).toBe(25);
    });

    it('should return 0 when totalsPageItem is not a percent markup', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new TotalsPageRowItem(estimate, 'id');
      const item = new TotalsPageItem(estimate, '1');
      item.type = TotalsPageItemType.Markup;
      item.calcType = MarkupCalcType.PerHour;
      item.value = 15;
      subject.totalsPageItem = item;

      expect(subject.percent).toBe(0);
    });
  });

  describe('calcType property', () => {
    it('should store calcType directly when totalsPageItem is not set', () => {
      const subject = new TotalsPageRowItem('eid', 'id');
      subject.calcType = MarkupCalcType.Percent;

      expect(subject.calcType).toBe(MarkupCalcType.Percent);
    });

    it('should delegate calcType reads and writes to totalsPageItem when totalsPageItem is set', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new TotalsPageRowItem(estimate, 'id');
      const item = new TotalsPageItem(estimate, '1');
      item.calcType = MarkupCalcType.PerHour;
      subject.totalsPageItem = item;

      expect(subject.calcType).toBe(MarkupCalcType.PerHour);

      subject.calcType = MarkupCalcType.MarginPercent;

      expect(subject.calcType).toBe(MarkupCalcType.MarginPercent);
      expect(item.calcType as MarkupCalcType).toBe(MarkupCalcType.MarginPercent);
    });
  });

  describe('recordDeleteAllowed', () => {
    let subject: TotalsPageRowItem;

    beforeEach(() => {
      subject = new TotalsPageRowItem('eid', 'id');
    });

    it('should return true when type is Markup', () => {
      subject.type = TotalsPageRowItemType.Markup;

      expect(subject.recordDeleteAllowed(ChangeMethod.CellEdit)).toBe(true);
    });

    it('should return true when type is Spacer', () => {
      subject.type = TotalsPageRowItemType.Spacer;

      expect(subject.recordDeleteAllowed(ChangeMethod.CellEdit)).toBe(true);
    });

    it('should return true when type is Subtotal', () => {
      subject.type = TotalsPageRowItemType.Subtotal;

      expect(subject.recordDeleteAllowed(ChangeMethod.CellEdit)).toBe(true);
    });

    it('should return false when type is NetCosts', () => {
      subject.type = TotalsPageRowItemType.NetCosts;

      expect(subject.recordDeleteAllowed(ChangeMethod.CellEdit)).toBe(false);
    });

    it('should return false when type is GrandTotal', () => {
      subject.type = TotalsPageRowItemType.GrandTotal;

      expect(subject.recordDeleteAllowed(ChangeMethod.CellEdit)).toBe(false);
    });

    it('should return false when type is LedgerCostType', () => {
      subject.type = TotalsPageRowItemType.LedgerCostType;

      expect(subject.recordDeleteAllowed(ChangeMethod.CellEdit)).toBe(false);
    });
  });

  describe('fieldChangeAllowed (instance method)', () => {
    let subject: TotalsPageRowItem;

    beforeEach(() => {
      subject = new TotalsPageRowItem('eid', 'id');
    });

    it('should allow percent change when type is Percent markup', () => {
      subject.type = TotalsPageRowItemType.Markup;
      subject.calcType = MarkupCalcType.Percent;

      expect(subject.fieldChangeAllowed('percent', ChangeMethod.CellEdit)).toBe(true);
    });

    it('should allow percent change when type is MarginPercent markup', () => {
      subject.type = TotalsPageRowItemType.Markup;
      subject.calcType = MarkupCalcType.MarginPercent;

      expect(subject.fieldChangeAllowed('percent', ChangeMethod.CellEdit)).toBe(true);
    });

    it('should not allow percent change when type is PerHour markup', () => {
      subject.type = TotalsPageRowItemType.Markup;
      subject.calcType = MarkupCalcType.PerHour;

      expect(subject.fieldChangeAllowed('percent', ChangeMethod.CellEdit)).toBe(false);
    });

    it('should allow name change for Markup with non-empty id', () => {
      subject.type = TotalsPageRowItemType.Markup;

      expect(subject.fieldChangeAllowed('name', ChangeMethod.CellEdit)).toBe(true);
    });

    it('should allow name change for Subtotal with non-empty id', () => {
      subject.type = TotalsPageRowItemType.Subtotal;

      expect(subject.fieldChangeAllowed('name', ChangeMethod.CellEdit)).toBe(true);
    });

    it('should allow name change for Spacer with non-empty id', () => {
      subject.type = TotalsPageRowItemType.Spacer;

      expect(subject.fieldChangeAllowed('name', ChangeMethod.CellEdit)).toBe(true);
    });

    it('should not allow name change when id is empty', () => {
      const emptyIdSubject = new TotalsPageRowItem('eid', '');
      emptyIdSubject.type = TotalsPageRowItemType.Markup;

      expect(emptyIdSubject.fieldChangeAllowed('name', ChangeMethod.CellEdit)).toBe(false);
    });

    it('should not allow name change for NetCosts', () => {
      subject.type = TotalsPageRowItemType.NetCosts;

      expect(subject.fieldChangeAllowed('name', ChangeMethod.CellEdit)).toBe(false);
    });

    it('should allow tag change when type is Markup', () => {
      subject.type = TotalsPageRowItemType.Markup;

      expect(subject.fieldChangeAllowed('tag', ChangeMethod.CellEdit)).toBe(true);
    });

    it('should not allow tag change when type is Subtotal', () => {
      subject.type = TotalsPageRowItemType.Subtotal;

      expect(subject.fieldChangeAllowed('tag', ChangeMethod.CellEdit)).toBe(false);
    });

    it('should return false for unknown field name', () => {
      subject.type = TotalsPageRowItemType.Markup;

      expect(subject.fieldChangeAllowed('unknownField', ChangeMethod.CellEdit)).toBe(false);
    });
  });

  describe('static fieldChangeAllowed', () => {
    it('should return true when entity is undefined', () => {
      expect(TotalsPageRowItem.fieldChangeAllowed(undefined, 'name', ChangeMethod.CellEdit)).toBe(true);
    });

    it('should allow name change when entity is a Markup TotalsPageRowItem with non-empty id', () => {
      const subject = new TotalsPageRowItem('eid', 'id');
      subject.type = TotalsPageRowItemType.Markup;

      expect(TotalsPageRowItem.fieldChangeAllowed(subject, 'name', ChangeMethod.CellEdit)).toBe(true);
    });

    it('should deny tag change when entity is a Subtotal TotalsPageRowItem', () => {
      const subject = new TotalsPageRowItem('eid', 'id');
      subject.type = TotalsPageRowItemType.Subtotal;

      expect(TotalsPageRowItem.fieldChangeAllowed(subject, 'tag', ChangeMethod.CellEdit)).toBe(false);
    });
  });

  describe('canCopyCell', () => {
    let subject: TotalsPageRowItem;

    beforeEach(() => {
      subject = new TotalsPageRowItem('eid', 'id');
    });

    it('should allow name copy for Subtotal but not other fields', () => {
      subject.type = TotalsPageRowItemType.Subtotal;

      expect(subject.canCopyCell('name')).toBe(true);
      expect(subject.canCopyCell('tag')).toBe(false);
      expect(subject.canCopyCell('percent')).toBe(false);
    });

    it('should allow name copy for Spacer but not other fields', () => {
      subject.type = TotalsPageRowItemType.Spacer;

      expect(subject.canCopyCell('name')).toBe(true);
      expect(subject.canCopyCell('tag')).toBe(false);
    });

    it('should not allow any copy for NetCosts', () => {
      subject.type = TotalsPageRowItemType.NetCosts;

      expect(subject.canCopyCell('name')).toBe(false);
      expect(subject.canCopyCell('tag')).toBe(false);
      expect(subject.canCopyCell('percent')).toBe(false);
    });

    it('should not allow any copy for GrandTotal', () => {
      subject.type = TotalsPageRowItemType.GrandTotal;

      expect(subject.canCopyCell('name')).toBe(false);
      expect(subject.canCopyCell('percent')).toBe(false);
    });

    it('should allow name, tag, and percent copy for Markup', () => {
      subject.type = TotalsPageRowItemType.Markup;

      expect(subject.canCopyCell('name')).toBe(true);
      expect(subject.canCopyCell('tag')).toBe(true);
      expect(subject.canCopyCell('percent')).toBe(true);
    });

    it('should not allow copy for unknown fields in Markup', () => {
      subject.type = TotalsPageRowItemType.Markup;

      expect(subject.canCopyCell('value')).toBe(false);
    });
  });

  describe('clone', () => {
    it('should create a copy with the same id, name, type, tag, and calcType', () => {
      const subject = new TotalsPageRowItem('eid', 'id', 'Test Name');
      subject.type = TotalsPageRowItemType.Markup;
      subject.calcType = MarkupCalcType.Percent;
      subject.tag = 'test-tag';

      const cloned = subject.clone();

      expect(cloned.id).toBe(subject.id);
      expect(cloned.name).toBe('Test Name');
      expect(cloned.type).toBe(TotalsPageRowItemType.Markup);
      expect(cloned.tag).toBe('test-tag');
      expect(cloned.calcType).toBe(MarkupCalcType.Percent);
    });

    it('should copy totalsPageItem with correct name when totalsPageItem is present', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new TotalsPageRowItem(estimate, 'id');
      const item = new TotalsPageItem(estimate, '1');
      item.name = 'Item Name';
      subject.totalsPageItem = item;
      subject.type = TotalsPageRowItemType.Markup;

      const cloned = subject.clone();

      expect(cloned.totalsPageItem).toBeDefined();
      expect(cloned.totalsPageItem).not.toBe(item);
      expect(cloned.name).toBe('Item Name');
      expect(cloned.calculatedTotals).toBe(cloned.totalsPageItem.calculatedTotals);
    });

    it('should copy to the provided target when copyTo is passed', () => {
      const subject = new TotalsPageRowItem('eid', 'id', 'Original');
      subject.type = TotalsPageRowItemType.Subtotal;
      const target = new TotalsPageRowItem('eid', 'other-id');

      const result = subject.clone(target);

      expect(result).toBe(target);
      expect(result.type).toBe(TotalsPageRowItemType.Subtotal);
      expect(result.name).toBe('Original');
      expect(result.id).toBe('id');
    });
  });

  describe('toJSON', () => {
    it('should return an object with estimate set to undefined', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new TotalsPageRowItem(estimate, 'id', 'Test Name');

      const json = subject.toJSON() as TotalsPageRowItem;

      expect(json).toBeDefined();
      expect(json.estimate).toBeUndefined();
      expect(json.id).toBe('id');
      expect(json.name).toBe('Test Name');
    });

    it('should clear totalsPageItem.estimate when totalsPageItem is set', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      const subject = new TotalsPageRowItem(estimate, 'id');
      const item = new TotalsPageItem(estimate, '1');
      subject.totalsPageItem = item;

      const json = subject.toJSON() as TotalsPageRowItem;

      expect(json.totalsPageItem).toBeDefined();
      expect(json.totalsPageItem.estimate).toBeUndefined();
    });
  });

  describe('generateFromEstimate', () => {
    let estimate: Estimate;

    beforeEach(() => {
      estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
    });

    it('should include CostType rows and a Spacer', () => {
      const result = TotalsPageRowItem.generateFromEstimate(estimate);

      const costTypeRows = result.filter(r => r.type === TotalsPageRowItemType.LedgerCostType);
      const spacerRows = result.filter(r => r.type === TotalsPageRowItemType.LedgerSpacer);
      expect(costTypeRows.length).toBeGreaterThan(0);
      expect(spacerRows.length).toBeGreaterThan(0);
      costTypeRows.forEach(row => {
        expect(row.costTypeCode).toBeTruthy();
      });
    });

    it('should include Subtotal row for active Subtotal item', () => {
      const item = new TotalsPageItem(estimate, 'sub-1');
      item.type = TotalsPageItemType.Subtotal;
      item.active = true;
      estimate.totalsPageItems.add(item);

      const result = TotalsPageRowItem.generateFromEstimate(estimate);

      const subtotalRow = result.find(r => r.type === TotalsPageRowItemType.Subtotal && r.id === 'sub-1');
      expect(subtotalRow).toBeDefined();
      expect(subtotalRow.totalsPageItem).toBe(item);
    });

    it('should include Markup row with correct calcType for active Markup item', () => {
      const item = new TotalsPageItem(estimate, 'markup-1');
      item.type = TotalsPageItemType.Markup;
      item.calcType = MarkupCalcType.Percent;
      item.value = 10;
      item.tag = 'markup-tag';
      item.active = true;
      estimate.totalsPageItems.add(item);

      const result = TotalsPageRowItem.generateFromEstimate(estimate);

      const markupRow = result.find(r => r.type === TotalsPageRowItemType.Markup && r.id === 'markup-1');
      expect(markupRow).toBeDefined();
      expect(markupRow.isPercentMarkup).toBe(true);
      expect(markupRow.percent).toBe(10);
      expect(markupRow.value).toBe(10);
      expect(markupRow.tag).toBe('markup-tag');
    });

    it('should exclude inactive Subtotal items from result', () => {
      const item = new TotalsPageItem(estimate, 'inactive-sub');
      item.type = TotalsPageItemType.Subtotal;
      item.active = false;
      estimate.totalsPageItems.add(item);

      const result = TotalsPageRowItem.generateFromEstimate(estimate);

      const inactiveRow = result.find(r => r.id === 'inactive-sub');
      expect(inactiveRow).toBeUndefined();
    });

    it('should assign incrementing order values to generated rows', () => {
      const result = TotalsPageRowItem.generateFromEstimate(estimate);

      for (let i = 1; i < result.length; i++) {
        expect(result[i].order).toBeGreaterThan(result[i - 1].order);
      }
    });
  });

  describe('getFieldValue (tabular row types)', () => {
    const totalFieldPath = TotalsPageRowItem.totalFieldPath;
    let estimate: Estimate;
    let subject: TotalsPageRowItem;

    beforeEach(() => {
      estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      estimate.estimateInfo.sections.jobEstimate.jobSize = 100;
      estimate.estimateInfo.sections.jobEstimate.jobUnit = 'sqft';
      estimate.netCosts = { total: 1000, quantity: 40 };
      estimate.total = 2000;

      subject = new TotalsPageRowItem(estimate, 'id');
      subject.calculatedTotals.total = 500;
      subject.calculatedTotals.quantity = 25;
    });

    it('should return net cost per unit (total / jobSize) when type is TabularNetCostsPerUnit', () => {
      subject.type = TotalsPageRowItemType.TabularNetCostsPerUnit;

      expect(subject.getFieldValue(totalFieldPath)).toBe(5); // 500 / 100
    });

    it('should return grand cost per unit (total / jobSize) when type is TabularGrandCostsPerUnit', () => {
      subject.type = TotalsPageRowItemType.TabularGrandCostsPerUnit;

      expect(subject.getFieldValue(totalFieldPath)).toBe(5); // 500 / 100
    });

    it('should return 0 for per-unit rows when jobSize is 0', () => {
      subject.type = TotalsPageRowItemType.TabularNetCostsPerUnit;
      estimate.estimateInfo.sections.jobEstimate.jobSize = 0;

      expect(subject.getFieldValue(totalFieldPath)).toBe(0);
    });

    it('should return percent of net costs (100 * total / netCosts) when type is TabularPercentOfNetCosts', () => {
      subject.type = TotalsPageRowItemType.TabularPercentOfNetCosts;

      expect(subject.getFieldValue(totalFieldPath)).toBe(50); // 100 * 500 / 1000
    });

    it('should return 0 for percent of net costs when netCosts total is 0', () => {
      subject.type = TotalsPageRowItemType.TabularPercentOfNetCosts;
      estimate.netCosts = { total: 0, quantity: 0 };

      expect(subject.getFieldValue(totalFieldPath)).toBe(0);
    });

    it('should return percent of grand costs (100 * total / grandTotal) when type is TabularPercentOfGrandCosts', () => {
      subject.type = TotalsPageRowItemType.TabularPercentOfGrandCosts;

      expect(subject.getFieldValue(totalFieldPath)).toBe(25); // 100 * 500 / 2000
    });

    it('should return 0 for percent of grand costs when grand total is 0', () => {
      subject.type = TotalsPageRowItemType.TabularPercentOfGrandCosts;
      estimate.total = 0;

      expect(subject.getFieldValue(totalFieldPath)).toBe(0);
    });

    it('should return the quantity value when type is TabularHours', () => {
      subject.type = TotalsPageRowItemType.TabularHours;

      expect(subject.getFieldValue(totalFieldPath)).toBe(25); // calculatedTotals.quantity
    });

    it('should return the raw value when the field is not a cost-type or total path', () => {
      subject.type = TotalsPageRowItemType.TabularPercentOfNetCosts;
      subject.name = 'Percent of Net Costs';

      expect(subject.getFieldValue(TotalsPageRowItem.nameof('name'))).toBe('Percent of Net Costs');
    });

    it('should return the raw value for non-tabular types', () => {
      subject.type = TotalsPageRowItemType.NetCosts;

      expect(subject.getFieldValue(totalFieldPath)).toBe(500);
    });
  });

  describe('createTablularRowItem', () => {
    it('should create a row item that copies calculated totals and sets the requested type', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);
      const source = new TotalsPageRowItem(estimate, 'src');
      source.calculatedTotals.total = 123;
      source.calculatedTotalsByCostTypeCode = { LAB: { total: 50, quantity: 5 } };

      const result = TotalsPageRowItem.createTablularRowItem(estimate, TotalsPageRowItemType.TabularHours, source);

      expect(result.type).toBe(TotalsPageRowItemType.TabularHours);
      expect(result.calculatedTotals).toBe(source.calculatedTotals);
      expect(result.calculatedTotalsByCostTypeCode).toBe(source.calculatedTotalsByCostTypeCode);
      expect(result.totalsPageItem).toBeDefined();
      expect(result.estimate).toBe(estimate);
      expect(result.id).toBeTruthy();
    });
  });

  describe('generateFromEstimate (tabular summary rows)', () => {
    it('should append tabular rows after the NetCosts and GrandTotal rows', () => {
      const estimate = new Estimate('', '');
      EstimateDataSource.buildMockEstimate(estimate);

      const netCosts = new TotalsPageItem(estimate, 'net-1');
      netCosts.type = TotalsPageItemType.NetCosts;
      estimate.totalsPageItems.add(netCosts);

      const grandTotal = new TotalsPageItem(estimate, 'grand-1');
      grandTotal.type = TotalsPageItemType.GrandTotal;
      estimate.totalsPageItems.add(grandTotal);

      const result = TotalsPageRowItem.generateFromEstimate(estimate);

      expect(result.some(r => r.type === TotalsPageRowItemType.NetCosts)).toBe(true);
      expect(result.some(r => r.type === TotalsPageRowItemType.TabularPercentOfNetCosts)).toBe(true);
      expect(result.some(r => r.type === TotalsPageRowItemType.TabularNetCostsPerUnit)).toBe(true);
      expect(result.some(r => r.type === TotalsPageRowItemType.TabularHours)).toBe(true);

      expect(result.some(r => r.type === TotalsPageRowItemType.GrandTotal)).toBe(true);
      expect(result.some(r => r.type === TotalsPageRowItemType.TabularPercentOfGrandCosts)).toBe(true);
      expect(result.some(r => r.type === TotalsPageRowItemType.TabularGrandCostsPerUnit)).toBe(true);
    });
  });

  describe('TotalsPageRowItemGroupRow', () => {
    describe('factory', () => {
      it('should create a TotalsPageRowItemGroupRow instance when factory is called', () => {
        const estimate = new Estimate('', '');
        EstimateDataSource.buildMockEstimate(estimate);

        const result = TotalsPageRowItemGroupRow.factory(true, estimate, undefined);

        expect(result).toBeDefined();
        expect(result instanceof TotalsPageRowItemGroupRow).toBe(true);
      });

      it('should create instance with id starting with @ when factory is called', () => {
        const estimate = new Estimate('', '');
        EstimateDataSource.buildMockEstimate(estimate);

        const result = TotalsPageRowItemGroupRow.factory(false, estimate, undefined) as TotalsPageRowItemGroupRow;

        expect(result.id.startsWith('@')).toBe(true);
      });
    });
  });
});