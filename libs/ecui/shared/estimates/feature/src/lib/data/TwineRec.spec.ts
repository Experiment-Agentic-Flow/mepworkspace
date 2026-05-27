import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { Estimate } from './estimate';
import { EstimateDataSource } from './estimate-data-source';
import { EstimatingEntity } from './estimating-entity';
import { EstimatingGroupEntity } from './estimating-group-entity';

describe('TwineRec', () => {
  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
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

      subject.isUnassignedField('name');
      subject.fieldChangeRequiresRecalc('name');
      subject.fieldChangeRequiresRetotal('name');

      expect(subject.orderFieldName).toBeUndefined();
      expect(subject.hasChildItems).toBeFalsy();
      const entity = new EstimatingGroupEntity(estimate, 'type-id', 'id');

      subject.copyFieldValue(undefined, 'code');
      expect(subject.copyFieldValue(entity, 'estimateId').estimateId).toEqual('@test');
    });
  });

  describe('userChangedField', () => {
    it('should return false for unchanged, invalid, and undefined values', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);

      const subject = new EstimatingGroupEntity(estimate, 'type-id', 'id');
      expect(subject.userChangedField('name', subject.getFieldValue('name'))).toBeFalsy();

      subject.userChangedField('name', false);

      expect(subject.userChangedField('estimateId', '1')).toBeTruthy();

      expect(subject.userChangedField('estimateId', undefined)).toBeFalsy();
    });
  });

  describe('isPending', () => {
    it('should return false when the id is not pending', () => {
      const estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate);

      const entity = new EstimatingEntity(estimate, 'type-id', 'id');
      expect(entity.isPending).toBeFalsy();
    });
  });
});
