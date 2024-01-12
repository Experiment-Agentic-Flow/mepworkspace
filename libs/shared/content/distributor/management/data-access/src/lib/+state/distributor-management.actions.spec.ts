import * as DistributorManagementActions from './distributor-management.actions';

describe('Distributor Management Actions', () => {
  it('should return load my distributors action', () => {
    expect(DistributorManagementActions.loadMyDistributors.type).toEqual('[DistributorManagement] Load MyDistributors');
  });

  it('should return load my distributors success action', () => {
    expect(DistributorManagementActions.loadMyDistributorsSuccess.type).toEqual('[DistributorManagement] Load MyDistributors Success');
  });

  it('should return load my distributors failure action', () => {
    expect(DistributorManagementActions.loadMyDistributorsFailure.type).toEqual('[DistributorManagement] Load MyDistributors Failure');
  });

  it('should return load erp vendors action', () => {
    expect(DistributorManagementActions.loadErpVendors.type).toEqual('[Contractor Integration] Load Erp Vendors');
  });

  it('should return load erp vendors success action', () => {
    expect(DistributorManagementActions.loadErpVendorsSuccess.type).toEqual('[Contractor Integration] Load Erp Vendors Success');
  });

  it('should return load erp vendors failure action', () => {
    expect(DistributorManagementActions.loadErpVendorsFailure.type).toEqual('[Contractor Integration] Load Erp Vendors Failure');
  });

  it('should return update relationship action', () => {
    expect(DistributorManagementActions.updateRelationship.type).toEqual('[Relationship Manager] Update Relationship');
  });

  it('should return update relationship success action', () => {
    expect(DistributorManagementActions.updateRelationshipSuccess.type).toEqual('[Relationship Manager] Update Relationship Success');
  });

  it('should return update relationship failure action', () => {
    expect(DistributorManagementActions.updateRelationshipFailure.type).toEqual('[Relationship Manager] Update Relationship Failure');
  });

  it('should return selected relationshipId action', () => {
    expect(DistributorManagementActions.selectedRelationshipId.type).toEqual('[Relationship Manager] Selected RelationshipId');
  });

  it('should return create relationship action', () => {
    expect(DistributorManagementActions.createRelationship.type).toEqual('[Relationship Manager] Create Relationship');
  });

  it('should return create relationship success action', () => {
    expect(DistributorManagementActions.createRelationshipSuccess.type).toEqual('[Relationship Manager] Create Relationship Success');
  });

  it('should return create relationship failure action', () => {
    expect(DistributorManagementActions.createRelationshipFailure.type).toEqual('[Relationship Manager] Create Relationship Failure');
  });

  it('should return delete relationship action', () => {
    expect(DistributorManagementActions.deleteRelationship.type).toEqual('[Relationship Manager] Delete Relationship');
  });

  it('should return delete relationship success action', () => {
    expect(DistributorManagementActions.deleteRelationshipSuccess.type).toEqual('[Relationship Manager] Delete Relationship Success');
  });

  it('should return create relationship failure action', () => {
    expect(DistributorManagementActions.deleteRelationshipFailure.type).toEqual('[Relationship Manager] Delete Relationship Failure');
  });
});
