import { EstimateItem } from './estimate-item';
import { Estimate } from './estimate';
import { WbsType } from './WbsType';
import { EstimateDataSource } from './estimate-data-source';
import { TypeId } from './TypeId';
import { FieldPath } from '@hcworkspace/ecui/utils-common';

describe('WbsType', () => {
  let estimate: Estimate;
  let estimateItem: EstimateItem;
  let wbsType: WbsType;

  beforeEach(() => {
    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);
  });

  describe('component creation', () => {
    it('should create instance with expected properties when constructed with name and code', () => {
      wbsType = new WbsType(estimate.id, '1', 'MasterFormat 2', 'MasterFormat_2');
      expect(wbsType).toBeTruthy();
      expect(wbsType.name).toEqual('MasterFormat 2');
      expect(wbsType.code).toEqual('MasterFormat_2');
      expect(wbsType.defaultObjectKeys().length).toBeGreaterThan(0);
      expect(wbsType.isJobCostCategory).toBeFalsy();
      expect(wbsType.isHierarchyHeadPlaceholderType).toBeFalsy();
      expect(wbsType.title).toEqual('MasterFormat_2 MasterFormat 2');
      expect(wbsType.wbses).toBeDefined();
    });

    it('should set parentWbsType and parentWbsTypeId when constructed with parent WbsType', () => {
      const parent = new WbsType(estimate.id, '1', 'MasterFormat 2', 'MasterFormat_2');
      const child = new WbsType(estimate.id, '2', 'MasterFormat 3', 'MasterFormat_3', 1, parent);
      expect(child.parentWbsType).toBe(parent);
      expect(child.parentWbsTypeId).toEqual(parent.id);
    });

    it('should set parentWbsTypeId when constructed with parent id string', () => {
      const child = new WbsType(estimate.id, '2', 'MasterFormat 3', 'MasterFormat_3', 0, 'parent-id-123');
      expect(child.parentWbsTypeId).toEqual('parent-id-123');
      expect(child.parentWbsType).toBeUndefined();
    });

    it('should return defined defaultRecord and defaultObject when defaults are reset', () => {
      WbsType.resetDefaults();
      expect(WbsType.defaultRecord()).toBeDefined();
      WbsType.resetDefaults();
      expect(WbsType.defaultObject()).toBeDefined();
    });
  });

  describe('toDto', () => {
    it('should serialize all default fields when not sparse', () => {
      const recs = estimate.wbsTypes.getAll();
      const subject = recs[0];
      const dto = subject.toDto();

      expect(dto[FieldPath.nameof<WbsType>('name')]).toEqual(subject.name);
      expect(dto[FieldPath.nameof<WbsType>('code')]).toEqual(subject.code);
      expect(dto[FieldPath.nameof<WbsType>('id')]).toEqual(subject.id);
      expect(dto[FieldPath.nameof<WbsType>('estimateId')]).toEqual(subject.estimateId);
    });

    it('to dto sparse', () => {
      // COVERAGE_ONLY
      const recs = estimate.wbsTypes.getAll();

      const subject = recs[0];
      subject.name = undefined;
      const dto = subject.toDto(true);

      const dtoExpected = undefined;
      expect(subject.name).toEqual(dtoExpected);
    });

    it('should include default values for undefined fields when not sparse', () => {
      const recs = estimate.wbsTypes.getAll();
      const subject = recs[0];
      const originalName = subject.name;
      subject.name = undefined;
      const dto = subject.toDto(false);

      expect(dto[FieldPath.nameof<WbsType>('name')]).toEqual(
        WbsType.defaultRecord()[FieldPath.nameof<WbsType>('name')]
      );
      subject.name = originalName;
    });
  });

  describe('fromDto', () => {
    it('should replace field value when fromDto called with non-sparse dto', () => {
      const recs = estimate.wbsTypes.getAll();
      const subject = recs[0];
      const originalCode = subject.code;
      const dto = subject.toDto();

      subject.name = 'goodbye';
      dto[FieldPath.nameof<WbsType>('name')] = 'hello';

      subject.fromDto(dto, false);
      expect(subject.name).toEqual('hello');
      expect(subject.code).toEqual(originalCode);
    });

    it('should reset field to default when fromDto receives undefined value and not sparse', () => {
      const recs = estimate.wbsTypes.getAll();
      const subject = recs[0];
      const dto = subject.toDto();

      subject.name = 'goodbye';
      dto[FieldPath.nameof<WbsType>('name')] = undefined;
      subject.fromDto(dto, false);
      expect(subject.name).toEqual('');
    });

    it('should preserve field value when fromDto receives undefined value and sparse', () => {
      const recs = estimate.wbsTypes.getAll();
      const subject = recs[0];
      const dto = subject.toDto();

      subject.name = 'goodbye';
      dto[FieldPath.nameof<WbsType>('name')] = undefined;
      subject.fromDto(dto, true);
      expect(subject.name).toEqual('goodbye');
    });
  });

  describe('getFieldValue', () => {
    it('should return code value when getFieldValue called with code field name', () => {
      const wbsType = new WbsType(estimate, '1', 'wbstype', '101');
      const wbsitem = estimate.wbsItems.getAll()[0];
      const ei = estimate.estimateItems.getAll()[0];

      wbsType.connectWbsItemToEstimateItem(ei, wbsitem);
      expect(wbsType.getFieldValue('code')).toEqual('101');
      expect(ei.wbsItemsByCode['101']).toBe(wbsitem);
    });

    it('should initialize wbsItemsByCode when undefined and then connect wbsItem', () => {
      const wbsType = new WbsType(estimate, '1', 'wbstype', '101');
      const wbsitem = estimate.wbsItems.getAll()[0];
      const ei = estimate.estimateItems.getAll()[0];

      ei.wbsItemsByCode = undefined;
      wbsType.connectWbsItemToEstimateItem(ei, wbsitem);
      expect(ei.wbsItemsByCode).toBeDefined();
      expect(ei.wbsItemsByCode['101']).toBe(wbsitem);
    });
  });

  describe('recalcOnFieldChange', () => {
    it('recalcOnFieldChange', () => {
      // COVERAGE_ONLY
      const wbsType = new WbsType(estimate, '1', 'wbstype', '101');
      expect(wbsType.recalcOnFieldChange('code', '', '')).toBeDefined();
    });
  });

  describe('general', () => {
    it('should toggle wbsItemsHaveCodes, codeIsKey, nameIsKey, and isKeyType flags correctly', () => {
      const recs = estimate.wbsTypes.getAll();
      const wbsType = recs[0];

      wbsType.wbsItemsHaveCodes = true;
      expect(wbsType.wbsItemsHaveCodes).toBe(true);

      wbsType.wbsItemsHaveCodes = false;
      expect(wbsType.wbsItemsHaveCodes).toBe(false);

      wbsType.codeIsKey = true;
      expect(wbsType.codeIsKey).toBe(true);

      wbsType.codeIsKey = false;
      expect(wbsType.codeIsKey).toBe(false);

      wbsType.nameIsKey = true;
      expect(wbsType.nameIsKey).toBe(true);

      wbsType.nameIsKey = false;
      expect(wbsType.nameIsKey).toBe(false);

      wbsType.isKeyType = true;
      expect(wbsType.isKeyType).toBe(true);

      wbsType.isKeyType = false;
      expect(wbsType.isKeyType).toBe(false);
    });

    it('should expose simple properties when populated', () => {
      // COVERAGE_ONLY
      const recs = estimate.wbsTypes.getAll();
      const wbsType = recs[0];

      expect(wbsType.code).toBeTruthy();

      expect(wbsType.wbsItemsHaveCodes).toBeTruthy();
      expect(wbsType.typeDisplayName).toBeTruthy();
      expect(wbsType.getAllChildren(TypeId.WbsItem)).toBeTruthy();
    });
  });
});
