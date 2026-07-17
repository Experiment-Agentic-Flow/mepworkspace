import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { Estimate } from './estimate';
import { EstimateDataSource } from './estimate-data-source';
import { EstimatingEntity } from './estimating-entity';
import { EstimatingGroupEntity } from './estimating-group-entity';

describe('TwineRec', () => {
  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      const subject = new EstimatingGroupEntity('est-id', 'type-id', 'id');
      expect(subject).toBeDefined();
      expect(subject.typeDisplayName).toBeDefined();
      expect(subject.fieldChangeAllowed(undefined, ChangeMethod.CellEdit)).toBeTruthy();
    });
  });

  describe('copyFieldValue', () => {
    it('should copy field value when the source record has the field', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);

      const subject = new EstimatingGroupEntity(estimate, 'type-id', 'id');

      expect(subject.isUnassignedField('name')).toBe(false);
      expect(subject.fieldChangeRequiresRecalc('name')).toBe(true);
      expect(subject.fieldChangeRequiresRetotal('name')).toBe(true);

      expect(subject.orderFieldName).toBeUndefined();
      expect(subject.hasChildItems).toBe(false);
      const entity = new EstimatingGroupEntity(estimate, 'type-id', 'id');

      expect(subject.copyFieldValue(undefined, 'code')).toBeUndefined();
      expect(subject.copyFieldValue(entity, 'estimateId').estimateId).toEqual('@test');
    });
  });

  describe('userChangedField', () => {
    it('should return false for unchanged, invalid, and undefined values', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);

      const subject = new EstimatingGroupEntity(estimate, 'type-id', 'id');
      expect(subject.userChangedField('name', subject.getFieldValue('name'))).toBe(false);

      subject.userChangedField('name', false);

      expect(subject.userChangedField('estimateId', '1')).toBe(true);
      expect(subject.getFieldValue('estimateId')).toEqual('1');

      expect(subject.userChangedField('estimateId', undefined)).toBe(false);
    });
  });

  describe('isPending', () => {
    it('should return false when the id is not pending', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);

      const entity = new EstimatingEntity(estimate, 'type-id', 'id');
      expect(entity.isPending).toBe(false);
    });

    it('should return true when the id starts with @', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);

      const entity = new EstimatingEntity(estimate, 'type-id', '@pending-id');
      expect(entity.isPending).toBe(true);
    });
  });
});
