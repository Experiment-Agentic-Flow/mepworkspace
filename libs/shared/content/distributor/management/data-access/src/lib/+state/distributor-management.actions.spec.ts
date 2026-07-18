import * as DistributorManagementActions from './distributor-management.actions';

describe('Distributor Management Actions', () => {
  it('should return load erp vendors action', () => {
    expect(DistributorManagementActions.loadErpVendors.type).toEqual('[Contractor Integration] Load Erp Vendors');
  });

  it('should return load erp vendors success action', () => {
    expect(DistributorManagementActions.loadErpVendorsSuccess.type).toEqual(
      '[Contractor Integration] Load Erp Vendors Success'
    );
  });

  it('should return load erp vendors failure action', () => {
    expect(DistributorManagementActions.loadErpVendorsFailure.type).toEqual(
      '[Contractor Integration] Load Erp Vendors Failure'
    );
  });

  it('should return update relationship action', () => {
    expect(DistributorManagementActions.updateRelationship.type).toEqual('[Relationship Manager] Update Relationship');
  });

  it('should return update relationship success action', () => {
    expect(DistributorManagementActions.updateRelationshipSuccess.type).toEqual(
      '[Relationship Manager] Update Relationship Success'
    );
  });

  it('should return update relationship failure action', () => {
    expect(DistributorManagementActions.updateRelationshipFailure.type).toEqual(
      '[Relationship Manager] Update Relationship Failure'
    );
  });

  it('should return selected relationshipId action', () => {
    expect(DistributorManagementActions.selectedRelationship.type).toEqual(
      '[Relationship Manager] Selected Relationship'
    );
  });

  it('should return create relationship action', () => {
    expect(DistributorManagementActions.createRelationship.type).toEqual('[Relationship Manager] Create Relationship');
  });

  it('should return create relationship success action', () => {
    expect(DistributorManagementActions.createRelationshipSuccess.type).toEqual(
      '[Relationship Manager] Create Relationship Success'
    );
  });

  it('should return create relationship failure action', () => {
    expect(DistributorManagementActions.createRelationshipFailure.type).toEqual(
      '[Relationship Manager] Create Relationship Failure'
    );
  });

  it('should return delete relationship action', () => {
    expect(DistributorManagementActions.deleteRelationship.type).toEqual('[Relationship Manager] Delete Relationship');
  });

  it('should return delete relationship success action', () => {
    expect(DistributorManagementActions.deleteRelationshipSuccess.type).toEqual(
      '[Relationship Manager] Delete Relationship Success'
    );
  });

  it('should return delete relationship failure action', () => {
    expect(DistributorManagementActions.deleteRelationshipFailure.type).toEqual(
      '[Relationship Manager] Delete Relationship Failure'
    );
  });

  it('should return load relationship action', () => {
    expect(DistributorManagementActions.loadRelationships.type).toEqual('[Relationship Manager] Load Relationships');
  });

  it('should return load relationship success action', () => {
    expect(DistributorManagementActions.loadRelationshipsSuccess.type).toEqual(
      '[Relationship Manager] Load Relationships Success'
    );
  });

  it('should return load relationship failure action', () => {
    expect(DistributorManagementActions.loadRelationshipsFailure.type).toEqual(
      '[Relationship Manager] Load Relationships Failure'
    );
  });

  it('should return load contacts action', () => {
    expect(DistributorManagementActions.loadContacts.type).toEqual('[Relationship Manager] Load Contacts');
  });

  it('should return load contacts success action', () => {
    expect(DistributorManagementActions.loadContactsSuccess.type).toEqual(
      '[Relationship Manager] Load Contacts Success'
    );
  });

  it('should return load contacts failure action', () => {
    expect(DistributorManagementActions.loadContactsFailure.type).toEqual(
      '[Relationship Manager] Load Contacts Failure'
    );
  });

  it('should return create contact action', () => {
    expect(DistributorManagementActions.createContact.type).toEqual('[Relationship Manager] Create Contact');
  });

  it('should return create contact success action', () => {
    expect(DistributorManagementActions.createContactSuccess.type).toEqual(
      '[Relationship Manager] Create Contact Success'
    );
  });

  it('should return create contact failure action', () => {
    expect(DistributorManagementActions.createContactFailure.type).toEqual(
      '[Relationship Manager] Create Contact Failure'
    );
  });

  it('should return delete contact action', () => {
    expect(DistributorManagementActions.deleteContact.type).toEqual('[Relationship Manager] Delete Contact');
  });

  it('should return delete contact success action', () => {
    expect(DistributorManagementActions.deleteContactSuccess.type).toEqual(
      '[Relationship Manager] Delete Contact Success'
    );
  });

  it('should return delete contact failure action', () => {
    expect(DistributorManagementActions.deleteContactFailure.type).toEqual(
      '[Relationship Manager] Delete Contact Failure'
    );
  });
});
