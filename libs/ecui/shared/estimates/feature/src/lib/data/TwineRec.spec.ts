import { ChangeMethod } from  '@hcworkspace/ecui/utils-common-model';
import { Estimate } from './Estimate';
import { EstimateDataSource } from './EstimateDataSource';
import { EstimatingEntity, EstimatingGroupEntity, TwineRec } from './TwineRec';

describe('TwineRec', () => {
  let subject: EstimatingGroupEntity;

  it('should create', () => {
    subject = new EstimatingGroupEntity('est-id', 'type-id', 'id');
    expect(subject).toBeDefined();
    expect(subject.typeDisplayName).toBeDefined();
    expect(subject.fieldChangeAllowed(undefined, ChangeMethod.CellEdit)).toBeTruthy();
  });

  it('copy Field value', () => {
    const estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);

    subject = new EstimatingGroupEntity(estimate, 'type-id', 'id');

    subject.isUnassignedField('name');
    subject.fieldChangeRequiresRecalc('name');
    subject.fieldChangeRequiresRetotal('name');

    expect(subject.orderFieldName).toBeUndefined();
    expect(subject.hasChildItems).toBeFalsy();
    const entity = new EstimatingGroupEntity(estimate, 'type-id', 'id');

    subject.copyFieldValue(undefined, 'code');
    expect(subject.copyFieldValue(entity, 'estimateId').estimateId).toEqual('@test');
  });

  it('user Changed Field', () => {
    const estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);

    subject = new EstimatingGroupEntity(estimate, 'type-id', 'id');
    expect(subject.userChangedField('name', subject.getFieldValue('name'))).toBeFalsy();

    subject.userChangedField('name', false);

    expect(subject.userChangedField('estimateId', '1')).toBeTruthy();

    expect(subject.userChangedField('estimateId', undefined)).toBeFalsy();
  });

  it('EstimatingEntity', () => {
    const estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);

    const entity = new EstimatingEntity(estimate, 'type-id', 'id');
    expect(entity.isPending).toBeFalsy();
  });
});
