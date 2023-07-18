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
});
