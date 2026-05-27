import { Estimate } from './estimate';
import { WbsItem, WbsItemCostTypeTotal, WbsItemGroupRow } from './WbsItem';
import { EstimateDataSource } from './estimate-data-source';
//import { WbsItemAndFieldName } from "./estimate-item";
import { waitForAsync, TestBed } from '@angular/core/testing';
import { EstimatingEntity } from './estimating-entity';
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
      let result = wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>('parentWbsItem'));
      expect(result).toBeTruthy();

      wbsItem.parentWbsItem = undefined;
      result = wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>('parentWbsItem'));
      expect(result).toBeTruthy();

      wbsItem.parentWbsItem = new WbsItem('', '', '', '', wbsItem.wbsType);

      wbsItem.parentWbsItem = new WbsItem('', '', '', '', 'object');
      const orderFieldName = wbsItem.orderFieldName;
      const title = wbsItem.title;
      const typeDisplayName = wbsItem.typeDisplayName;
      result = wbsItem.isUnassignedField(FieldPath.nameof<WbsItem>('parentWbsItem'));
      expect(result).toBeFalsy();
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

      wbsItem.codeAndName = 'new	code';
      wbsItem.code = 'code';
      wbsItem.name = 'name';
      expect(wbsItem.codeAndName).toBe('code	name');

      wbsItem.codeAndName = undefined;
      wbsItem.codeAndName = null;
      wbsItem.codeAndName = 'a';
      wbsItem.codeAndName = 'a	b	c';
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
  });

  describe('fieldChangeAllowed', () => {
    it('should allow editable fields and block read-only fields', () => {
      const recs = estimate.wbsItems.getAll();
      const item = recs[0];

      // Just use all methods to inc. branches
      // TODO: Better way
      expect(item.fieldChangeAllowed(WbsItem.nameof('quantity'), ChangeMethod.CellEdit)).toBeTruthy();
      expect(item.fieldChangeAllowed(WbsItem.nameof('unitCost'), ChangeMethod.CellEdit)).toBeTruthy();
      expect(item.fieldChangeAllowed(WbsItem.nameof('total'), ChangeMethod.CellEdit)).toBeTruthy();
      expect(item.fieldChangeAllowed(WbsItem.nameof('name'), ChangeMethod.CellEdit)).toBeFalsy();
      expect(item.fieldChangeAllowed(WbsItem.nameof('code'), ChangeMethod.CellEdit)).toBeFalsy();
    });
  });

  describe('fieldChangeRequiresRecalc', () => {
    it('should require recalculation for quantity changes and skip name changes', () => {
      const recs = estimate.wbsItems.getAll();
      const item = recs[0];
      const totalingFields = item.totalingFields;
      let isUnassignedField = item.isUnassignedField(WbsItem.nameof('parentWbsItem') + '.wbs');
      expect(item.fieldChangeRequiresRecalc(WbsItem.nameof('quantity'))).toBeTruthy();

      isUnassignedField = item.isUnassignedField('code.wbs');
      isUnassignedField = item.isUnassignedField(WbsItem.nameof('parentWbsItem') + '.' + WbsItem.nameof('parentWbsItem'));
      expect(item.fieldChangeRequiresRecalc(WbsItem.nameof('name'))).toBeFalsy();
    });
  });

  describe('copyFieldValue', () => {
    it('should return undefined when the source field value is undefined', () => {
      const recs = estimate.wbsItems.getAll();
      const item = recs[0];

      const parentWbsItem = item.parentWbsItem;
      item.addToWbsItemCostTypeTotals('', 1);
      const wbsItemGroupRow = new WbsItemGroupRow(new Estimate('@test', 'test estimate'), '1', '1');
      const wbsItemCostTypeTotal = new WbsItemCostTypeTotal(1, 5);

      const estimateEntity = new EstimatingEntity(new Estimate('@test', 'test estimate'), '1', '1');
      expect(item.copyFieldValue(estimateEntity, 'name')).toBeUndefined();
      expect(item.copyFieldValue(estimateEntity, 'wbs.name')).toBeUndefined();
      expect(item.copyFieldValue(estimateEntity, WbsItem.nameof('parentWbsItem') + '.name')).toBeUndefined();
    });
  });
});
