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

  it('should return load distributors action', () => {
    expect(DistributorManagementActions.loadDistributors.type).toEqual('[DistributorManagement] Load Distributors');
  });

  it('should return load distributors success action', () => {
    expect(DistributorManagementActions.loadDistributorsSuccess.type).toEqual('[DistributorManagement] Load Distributors Success');
  });

  it('should return load distributors failure action', () => {
    expect(DistributorManagementActions.loadDistributorsFailure.type).toEqual('[DistributorManagement] Load Distributors Failure');
  });

  it('should return delete distributor action', () => {
    expect(DistributorManagementActions.distributorDeleted.type).toEqual('[DistributorManagement] Distributor Deleted');
  });
});
