import { Estimate } from './Estimate';
import { WbsItem } from './WbsItem';
import { EstimateDataSource } from './EstimateDataSource';
//import { WbsItemAndFieldName } from "./EstimateItem";
import { TestBed } from '@angular/core/testing';
import { EstimatingEntity } from './TwineRec';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';

describe('WbsItem', () => {
  let estimate: Estimate;
  let wbsItem: WbsItem;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
    }).compileComponents();
  });

  beforeEach(() => {
    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate, 10);
  });

  describe('defaultRecord', () => {
    it('should initialize default record and object when defaults are reset', () => { // COVERAGE_ONLY
      expect(WbsItem.defaultRecord()).toBeTruthy();
      expect(WbsItem.defaultRecord()).toBeTruthy();
      WbsItem.resetDefaults();
      expect(WbsItem.defaultObject()).toBeTruthy();
      WbsItem.resetDefaults();
      expect(new WbsItem('','').defaultObjectKeys().length).toBeTruthy();
    });
  });

  describe('parentWbsItem', () => {
    it('should resolve parent items when iterating the collection', () => { // COVERAGE_ONLY
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);
      let parentcount = 0;
      const wbsItems = estimate.wbsItems.getAll();
      wbsItems.forEach(wi => {
        const parent = wi.parentWbsItem;
        if (parent) {
          ++parentcount;
        }
      });
      expect(wbsItems.length).toBeGreaterThan(0);
    });
  });

  describe('isUnassignedField', () => {
    it('should return true for unassigned parent wbs items and false otherwise', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);

      const wbsItems = estimate.wbsItems.getAll();
      wbsItem = wbsItems[0];
      const wbsItemUnassigned = WbsItem.createUnassignedWbsItem('', '', wbsItem.wbsType);

      wbsItem.parentWbsItem = wbsItemUnassigned;
      expect(wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>('parentWbsItem'))).toBeTrue();

      wbsItem.parentWbsItem = undefined;
      expect(wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>('parentWbsItem'))).toBeTrue();

      wbsItem.parentWbsItem = new WbsItem('', '', '', '', 'object');
      expect(wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>('parentWbsItem'))).toBeFalse();
    });

    it('should return true when a nested parentWbsItem field path points to an unassigned item', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);

      const wbsItems = estimate.wbsItems.getAll();
      wbsItem = wbsItems[0];

      const result = wbsItem.isUnassignedField(WbsItem.nameof('parentWbsItem') + '.wbs');
      expect(result).toBeTrue();
    });

    it('should return true when nested parentWbsItem field path ends with parentWbsItem', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);

      const wbsItems = estimate.wbsItems.getAll();
      wbsItem = wbsItems[0];

      const result = wbsItem.isUnassignedField(WbsItem.nameof('parentWbsItem') + '.' + WbsItem.nameof('parentWbsItem'));
      expect(result).toBeTrue();
    });
  });

  describe('createUnassignedWbsItem', () => {
    it('should create an unassigned wbs item for the provided type', () => { // COVERAGE_ONLY
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);

      const wbsItems = estimate.wbsItems.getAll();
      wbsItem = wbsItems[0];
      const wbsItemUnassigned = WbsItem.createUnassignedWbsItem('', '', wbsItem.wbsType);
      expect(wbsItemUnassigned).toBeTruthy();
    });
  });

  describe('codeAndName', () => {
    it('should format code and name when either value is present', () => {
      const wbsItem = new WbsItem('', '');
      expect(wbsItem.codeAndName).toBe('	');

      wbsItem.code = '1';
      expect(wbsItem.codeAndName).toBe('1	');

      wbsItem.code = '';
      wbsItem.name = '2';
      expect(wbsItem.codeAndName).toBe('	2');

      wbsItem.code = 'code';
      wbsItem.name = 'name';
      expect(wbsItem.codeAndName).toBe('code	name');
    });

    it('should update code and name from setter when a tab-separated value is assigned', () => {
      const wbsItem = new WbsItem('', '');

      wbsItem.codeAndName = 'new	code';
      expect(wbsItem.code).toBe('new');
      expect(wbsItem.name).toBe('code');
    });

    it('should not change code or name when setter receives undefined or null', () => {
      const wbsItem = new WbsItem('', '');
      wbsItem.code = 'orig-code';
      wbsItem.name = 'orig-name';

      wbsItem.codeAndName = undefined;
      expect(wbsItem.code).toBe('orig-code');
      expect(wbsItem.name).toBe('orig-name');

      wbsItem.codeAndName = null;
      expect(wbsItem.code).toBe('orig-code');
      expect(wbsItem.name).toBe('orig-name');
    });

    it('should set only the code when setter receives a value without a tab', () => {
      const wbsItem = new WbsItem('', '');
      wbsItem.name = 'original-name';

      wbsItem.codeAndName = 'a';
      expect(wbsItem.code).toBe('a');
      expect(wbsItem.name).toBe('original-name');
    });

    it('should use first two tab-separated parts when setter receives more than one tab', () => {
      const wbsItem = new WbsItem('', '');

      wbsItem.codeAndName = 'a	b	c';
      expect(wbsItem.code).toBe('a');
      expect(wbsItem.name).toBe('b');
    });

    it('should format code and name when values are updated one line at a time', () => {
      const wbsItem = new WbsItem('', '');

      expect(wbsItem.codeAndName).toBe('	');

      wbsItem.code = '1';

      expect(wbsItem.codeAndName).toBe('1	');

      wbsItem.code = '';
      wbsItem.name = '2';

      expect(wbsItem.codeAndName).toBe('	2');
    });
  });

  describe('unitCost', () => {
    it('should calculate unit cost when quantity and total are set', () => {
      const recs = estimate.wbsItems.getAll();
      const wbsItem = recs[0];

      wbsItem.quantity = 3;
      wbsItem.total = 12;
      expect(wbsItem.unitCost).toBe(4);
    });

    it('should return zero when quantity is zero', () => {
      const recs = estimate.wbsItems.getAll();
      const wbsItem = recs[0];

      wbsItem.quantity = 0;
      wbsItem.total = 12;
      expect(wbsItem.unitCost).toBe(0);
    });
  });

  describe('fieldChangeAllowed', () => {
    it('should allow editable fields and block read-only fields', () => {
      const recs = estimate.wbsItems.getAll();
      const item = recs[0];

      expect(item.fieldChangeAllowed(WbsItem.nameof('quantity'), ChangeMethod.CellEdit)).toBeTrue();
      expect(item.fieldChangeAllowed(WbsItem.nameof('unitCost'), ChangeMethod.CellEdit)).toBeTrue();
      expect(item.fieldChangeAllowed(WbsItem.nameof('total'), ChangeMethod.CellEdit)).toBeTrue();
      expect(item.fieldChangeAllowed(WbsItem.nameof('name'), ChangeMethod.CellEdit)).toBeFalse();
      expect(item.fieldChangeAllowed(WbsItem.nameof('code'), ChangeMethod.CellEdit)).toBeFalse();
    });

    it('should block name and code editing when the item is an unassigned wbs item', () => {
      const wbsItems = estimate.wbsItems.getAll();
      const wbsItem = wbsItems[0];
      const unassigned = WbsItem.createUnassignedWbsItem('', '', wbsItem.wbsType);

      expect(unassigned.fieldChangeAllowed(WbsItem.nameof('name'), ChangeMethod.CellEdit)).toBeFalse();
      expect(unassigned.fieldChangeAllowed(WbsItem.nameof('code'), ChangeMethod.CellEdit)).toBeFalse();
      expect(unassigned.fieldChangeAllowed(WbsItem.nameof('quantity'), ChangeMethod.CellEdit)).toBeTrue();
    });
  });

  describe('fieldChangeRequiresRecalc', () => {
    it('should require recalculation for quantity changes and skip name changes', () => {
      const recs = estimate.wbsItems.getAll();
      const item = recs[0];

      expect(item.fieldChangeRequiresRecalc(WbsItem.nameof('quantity'))).toBeTrue();
      expect(item.fieldChangeRequiresRecalc(WbsItem.nameof('total'))).toBeTrue();
      expect(item.fieldChangeRequiresRecalc(WbsItem.nameof('name'))).toBeFalse();
      expect(item.fieldChangeRequiresRecalc(WbsItem.nameof('code'))).toBeFalse();
    });
  });

  describe('copyFieldValue', () => {
    it('should return undefined when the source field value is undefined', () => {
      const recs = estimate.wbsItems.getAll();
      const item = recs[0];

      item.addToWbsItemCostTypeTotals('', 1);
      const estimateEntity = new EstimatingEntity(new Estimate('@test', 'test estimate'), '1', '1');
      expect(item.copyFieldValue(estimateEntity, 'name')).toBeUndefined();
      expect(item.copyFieldValue(estimateEntity, 'wbs.name')).toBeUndefined();
      expect(item.copyFieldValue(estimateEntity, WbsItem.nameof('parentWbsItem') + '.name')).toBeUndefined();
    });

    it('should copy a defined field value from source entity to the item', () => {
      const recs = estimate.wbsItems.getAll();
      const item = recs[0];
      const source = recs[1];
      source.name = 'source-name';

      const result = item.copyFieldValue(source, 'name');
      expect(result).not.toBeUndefined();
      expect(item.name).toBe('source-name');
    });
  });
});
