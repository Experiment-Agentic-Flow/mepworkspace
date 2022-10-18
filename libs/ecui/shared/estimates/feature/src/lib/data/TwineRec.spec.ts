import { ChangeMethod, ViewRow } from '@hcworkspace/ecui/ui-common';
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

    const defaultObjectKeys = subject.defaultObjectKeys();
    const rowCreated = subject.rowCreated(new ViewRow());
    const totalingFields = subject.totalingFields;
    const getChildItems = subject.getChildItems();
    subject.isUnassignedField('name');
    subject.fieldChangeRequiresRecalc('name');
    subject.fieldChangeRequiresRetotal('name');

    expect(subject.orderFieldName).toBeUndefined();
    expect(subject.hasChildItems).toBeFalsy();
    // expect(subject.recalcOnFieldChange('code', '', '')).toBeFalsy();
    // expect(subject.recalcOnFieldChange('code', '', undefined)).toBeFalsy();
    // expect(subject.recalcOnFieldChange('estimateId', undefined, '1')).toBeFalsy();

    const typeName = subject.getUserFriendlyTypeName();
    //let typeFieldInfo = subject.getTypeFieldInfos();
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
/*
  it('change first Char To UpperCase', () => {
    const estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);

    subject = new EstimatingGroupEntity(estimate, 'type-id', 'id');
    let text = TwineRec.firstCharToUpperCase('Name');

    text = TwineRec.firstCharToUpperCase('name');
    expect(text).toBe('Name');
  });

  it('change first Char To LowerCase', () => {
    const estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate);

    subject = new EstimatingGroupEntity(estimate, 'type-id', 'id');
    let text = TwineRec.firstCharToLowerCase('name');

    text = TwineRec.firstCharToLowerCase('Name');
    expect(text).toBe('name');
  });
*/  
});
