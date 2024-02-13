import * as ManageContractorsActions from './manage-contractors.actions';

describe('Manage Contractors Actions', () => {
  it('should return open assign popup action', () => {
    expect(ManageContractorsActions.openAssignPopUp.type).toEqual(
      '[ManageContractors/API] Open Assign Point of Contact Popup'
    );
  });

  it('should return close assign popup action', () => {
    expect(ManageContractorsActions.closeAssignPopUp.type).toEqual(
      '[ManageContractors/API] Close Assign Point of Contact Popup'
    );
  });

  it('should return open upload popup action', () => {
    expect(ManageContractorsActions.openUploadPopUp.type).toEqual(
      '[ManageContractors/API] Open Upload Price File Popup'
    );
  });

  it('should return close upload popup action', () => {
    expect(ManageContractorsActions.closeUploadPopUp.type).toEqual(
      '[ManageContractors/API] Close Upload Price File Popup'
    );
  });

  it('should return open edit popup action', () => {
    expect(ManageContractorsActions.openEditPopUp.type).toEqual('[ManageContractors/API] Open Edit Relationship Popup');
  });

  it('should return close edit popup action', () => {
    expect(ManageContractorsActions.closeEditPopUp.type).toEqual(
      '[ManageContractors/API] Close Edit Relationship Popup'
    );
  });

  it('should return all relationships action', () => {
    expect(ManageContractorsActions.loadAllRelationships.type).toEqual(
      '[ManageContractors/API] Get All Relationships'
    );
  });
  it('should return all relationships success action', () => {
    expect(ManageContractorsActions.loadAllRelationshipsSuccess.type).toEqual(
      '[ManageContractors/API] Get All Relationships Success'
    );
  });
  it('should return all relationships failure action', () => {
    expect(ManageContractorsActions.loadAllRelationshipsFailure.type).toEqual(
      '[ManageContractors/API] Get All Relationships Failure'
    );
  });
  it('should return load contractor details action', () => {
    expect(ManageContractorsActions.loadContractorDetails.type).toEqual(
      '[ManageContractors/API] Get Contractor Details'
    );
  });
  it('should return load contractor details success action', () => {
    expect(ManageContractorsActions.loadContractorDetailsSuccess.type).toEqual(
      '[ManageContractors/API] Get Contractor Details Success'
    );
  });
  it('should return load contractor details failure action', () => {
    expect(ManageContractorsActions.loadContractorDetailsFailure.type).toEqual(
      '[ManageContractors/API] Get Contractor Details Failure'
    );
  });
  it('should return all distributor branches success action', () => {
    expect(ManageContractorsActions.loadDistributorBranchesSuccess.type).toEqual(
      '[ManageContractors/API] Get Distributor Branches Success'
    );
  });
  it('should return all distributor branches action', () => {
    expect(ManageContractorsActions.loadDistributorBranches.type).toEqual(
      '[ManageContractors/API] Get Distributor Branches'
    );
  });
  it('should return all distributor branches failure action', () => {
    expect(ManageContractorsActions.loadDistributorBranchesFailure.type).toEqual(
      '[ManageContractors/API] Get Distributor Branches Failure'
    );
  });
  it('should return edit relationship details action', () => {
    expect(ManageContractorsActions.updatedRelationshipDetails.type).toEqual(
      '[ManageContractors/API] Edit Relationship Details'
    );
  });
  it('should return edit relationship details success action', () => {
    expect(ManageContractorsActions.updatedRelationshipDetailsSuccess.type).toEqual(
      '[ManageContractors/API] Edit Relationship Details Success'
    );
  });
  it('should return edit relationship details failure action', () => {
    expect(ManageContractorsActions.updatedRelationshipDetailsFailure.type).toEqual(
      '[ManageContractors/API] Edit Relationship Details Failure'
    );
  });
  it('should return load price columns action', () => {
    expect(ManageContractorsActions.loadPriceColumns.type).toEqual(
      '[DistributorFiles/API] Get Price Columns'
    );
  });
  it('should return load price columns success action', () => {
    expect(ManageContractorsActions.loadPriceColumnsSuccess.type).toEqual(
      '[DistributorFiles/API] Get Price Columns Success'
    );
  });
  it('should return load price columns failure action', () => {
    expect(ManageContractorsActions.loadPriceColumnsFailure.type).toEqual(
      '[DistributorFiles/API] Get Price Columns Failure'
    );
  });
  it('should return refresh contractors grid action', () => {
    expect(ManageContractorsActions.resetContractorsGridData.type).toEqual(
      '[ManageContractors] Reset Contractor Grid Data'
    );
  });
});
