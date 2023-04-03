import * as JobManagementActions from './job-management.actions';

describe('Job Management Actions', () => {
  it('should handle job import dialog action', () => {
    expect(JobManagementActions.handleJobImportDialog.type).toEqual(
      '[JobManagement Page] HandleJobImportDialog'
    );
  });

  it('should handle add new mfr dialog action', () => {
    expect(JobManagementActions.handleAddNewMfrDialog.type).toEqual(
      '[JobManagement Page] HandleAddNewMfrDialog'
    );
  });

  // it('should handle job config dialog action', () => {
  //   expect(JobManagementActions.handleJobConfigDialog.type).toEqual(
  //     '[JobManagement Page] HandleJobConfigDialog'
  //   );
  // });

  // it('should handle job config review dialog action', () => {
  //   expect(JobManagementActions.handleJobConfigReviewDialog.type).toEqual(
  //     '[JobManagement Page] HandleJobConfigReviewDialog'
  //   );
  // });

  it('should handle add new header dialog action', () => {
    expect(JobManagementActions.handleAddNewHeaderDialog.type).toEqual(
      '[JobManagement Page] HandleAddNewHeaderDialog'
    );
  });

  it('should handle add new property dialog action', () => {
    expect(JobManagementActions.handleAddNewPropertyDialog.type).toEqual(
      '[JobManagement Page] HandleAddNewPropertyDialog'
    );
  });

  it('should handle add new property value dialog action', () => {
    expect(JobManagementActions.handleAddNewPropertyValueDialog.type).toEqual(
      '[JobManagement Page] HandleAddNewPropertyValueDialog'
    );
  });

  it('should handle confirmation dialog action', () => {
    expect(JobManagementActions.handleConfirmationDialog.type).toEqual(
      '[JobManagement Page] HandleConfirmationDialog'
    );
  });

  // it('should handle job config rework dialog action', () => {
  //   expect(JobManagementActions.handleJobConfigReworkDialog.type).toEqual(
  //     '[JobManagement Page] HandleJobConfigReworkDialog'
  //   );
  // });

  // it('should handle attribute value mapping dialog action', () => {
  //   expect(JobManagementActions.handleAttributeValueMappingDialog.type).toEqual(
  //     '[JobManagement Page] HandleAttributeValueMapping'
  //   );
  // });

});
