import { TypeId, WbsType } from '@hcworkspace/ecui/shared/estimates/feature';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { WbsHierarchy } from './WbsHierarchy';

describe('WbsHierarchy', () => {
  let subject: WbsHierarchy;

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      subject = new WbsHierarchy('est-id', 'id', 'id');
      expect(subject).toBeDefined();
      expect(subject.typeDisplayName).toBeDefined();
      expect(subject.fieldChangeAllowed(undefined, ChangeMethod.CellEdit)).toBeTruthy();
    });
  });

  describe('defaultRecord', () => {
    it('should return a default record with field access when requested', () => {
      // COVERAGE_ONLY
      subject = WbsHierarchy.defaultRecord();
      expect(subject).toBeDefined();
      expect(subject.defaultObjectKeys()).toBeDefined();

      subject.setFieldValue('code', 'code');
      expect(subject.getFieldValue('code')).toBeDefined();
    });
  });

  describe('general', () => {
    it('should return WbsType children and round-trip dto values when serializing', () => {
      const wbsType = new WbsType('est-id', 'wbs-type-id', 'Type1', 'T1');
      subject = new WbsHierarchy('est-id', 'hierarchy-id', 'Test Name', 'TEST', [wbsType]);

      expect(subject.getAllChildren('unknown-type-id')).toEqual([]);
      expect(subject.getAllChildren(TypeId.WbsType)).toBe(subject.wbsTypes);
      expect(subject.getAllChildren(TypeId.WbsType)).toEqual([wbsType]);

      expect(subject.typeDisplayName).toEqual('Wbs Hierarchy');

      const dto = subject.toDto() as any;
      expect(dto['id']).toEqual('hierarchy-id');
      expect(dto['estimateId']).toEqual('est-id');
      expect(dto['name']).toEqual('Test Name');
      expect(dto['code']).toEqual('TEST');
      expect(dto['order']).toBeDefined();

      const subject2 = new WbsHierarchy('est-id', 'other-id', '');
      subject2.fromDto(dto);
      expect(subject2.name).toEqual('Test Name');
      expect(subject2.code).toEqual('TEST');
      expect(subject2.id).toEqual('hierarchy-id');
      expect(subject2.estimateId).toEqual('est-id');

      const subject1 = new WbsHierarchy('est-id', 'sparse-id', 'Sparse Name', 'SPARSE');
      const dto1 = subject1.toDto(true) as any;
      expect(dto1['name']).toEqual('Sparse Name');
      expect(dto1['code']).toEqual('SPARSE');
      subject1.fromDto(dto1, true);
      expect(subject1.name).toEqual('Sparse Name');
      expect(subject1.id).toEqual('sparse-id');
    });

    it('should return true when isMyIdOrTypeId matches own id and false when it does not', () => {
      const wbsType = new WbsType('est-id', 'wbs-type-id', 'Type1', 'T1');
      subject = new WbsHierarchy('est-id', 'hierarchy-id', 'Test Name', undefined, [wbsType]);

      expect(subject.isMyIdOrTypeId('hierarchy-id')).toBe(true);
      expect(subject.isMyIdOrTypeId('wbs-type-id')).toBe(true);
      expect(subject.isMyIdOrTypeId('unknown-id')).toBe(false);
    });
  });

  describe('recalcOnFieldChange', () => {
    it('should create a trackable change update when a field changes', () => {
      // COVERAGE_ONLY
      subject = new WbsHierarchy('est-id', 'id', undefined, '1');

      expect(subject.recalcOnFieldChange('code', '', '')).toBeDefined();
    });
  });
});
