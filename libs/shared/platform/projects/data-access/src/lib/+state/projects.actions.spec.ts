import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

import * as fromProjects from './projects.actions';

describe('Projects Actions', () => {
  it('should return loadProjects action', () => {
    expect(fromProjects.loadProjects().type).toBe('[Projects] Load Customer Projects');
  });

  it('should return loadProjectsSuccess action', () => {
    expect(fromProjects.loadProjectsSuccess({ projects: [] }).type).toBe('[Projects] Load Customer Projects Success');
  });

  it('should return loadProjectsFailure action', () => {
    expect(fromProjects.loadProjectsFailure({ errorMessage: 'failed' }).type).toBe(
      '[Projects] Load Customer Projects Failure'
    );
  });

  it('should return setCustomersConnectLicenseId action', () => {
    expect(fromProjects.setCustomersConnectLicenseId({ accountId: '', productSku: '' }).type).toBe(
      '[Projects] Set Customers Connect License Id'
    );
  });

  it('should return setCustomersConnectLicenseIdSuccess action', () => {
    expect(fromProjects.setCustomersConnectLicenseIdSuccess({ licenseId: '' }).type).toBe(
      '[Projects] Set Customers Connect License Id Success'
    );
  });

  it('should return setCustomersConnectLicenseIdFailure action', () => {
    expect(fromProjects.setCustomersConnectLicenseIdFailure({ errorMessage: {} }).type).toBe(
      '[Projects] Set Customers Connect License Id Failure'
    );
  });

  it('should return createProject action', () => {
    const payload = <any>{};
    expect(fromProjects.createProject(payload).type).toBe('[Projects] Create Project');
  });

  it('should return createProjectSuccess action', () => {
    const payload: ProjectResponse = <any>{};
    expect(fromProjects.createProjectSuccess(payload).type).toBe('[Projects] Create Project Success');
  });

  it('should return createProjectFailure action', () => {
    expect(fromProjects.createProjectError().type).toBe('[Projects] Create Project Error');
  });

  it('should return editProject action', () => {
    const payload = <any>{};
    expect(fromProjects.editProject(payload).type).toBe('[Projects] Edit Project');
  });

  it('should return editProjectSuccess action', () => {
    const payload: ProjectResponse = <any>{};
    expect(fromProjects.editProjectSuccess(payload).type).toBe('[Projects] Edit Project Success');
  });

  it('should return editProjectSuccessWithReset action', () => {
    const payload: ProjectResponse = <any>{};
    expect(fromProjects.editProjectSuccessWithReset(payload).type).toBe('[Projects] Edit Success And Reset Project');
  });

  it('should return editProjectFailure action', () => {
    expect(fromProjects.editProjectError().type).toBe('[Projects] Edit Project Error');
  });

  it('should return deleteProject action', () => {
    const payload: string = <any>{};
    expect(fromProjects.deleteProject(payload).type).toBe('[Projects] Delete Project');
  });

  it('should return deleteProjectSuccess action', () => {
    const payload: string = <any>{};
    expect(fromProjects.deleteProjectSuccess(payload).type).toBe('[Projects] Delete Project Success');
  });

  it('should return deleteProjectFailure action', () => {
    expect(fromProjects.deleteProjectError().type).toBe('[Projects] Delete Project Error');
  });

  it('should return deleteProjectFinished action', () => {
    expect(fromProjects.deleteProjectFinished().type).toBe('[Projects] Delete Project Finished');
  });

  it('should return selectProject action', () => {
    const payload: string = <any>{};
    expect(fromProjects.selectProject(payload).type).toBe('[Projects] Select Project');
  });

  it('should return selectProjectOnDuplicate action', () => {
    expect(fromProjects.selectProjectOnDuplicate({ id: 'uuid', name: 'name' }).type).toEqual(
      '[Projects] Select Project On Duplicate'
    );
  });

  it('should return resetSelectedProject action', () => {
    expect(fromProjects.resetSelectedProject().type).toBe('[Projects] Reset Selected Project');
  });

  it('should return loadUsersForProject action', () => {
    expect(fromProjects.loadUsersForProject({ projectId: 'asdf' }).type).toBe('[Projects] Load Users For Project');
  });

  it('should return loadUsersForProjectSuccess action', () => {
    expect(fromProjects.loadUsersForProjectSuccess({ users: [] }).type).toBe(
      '[Projects] Load Users For Project Success'
    );
  });

  it('should return loadUsersForProjectFailure action', () => {
    expect(fromProjects.loadUsersForProjectFailure({ errorMessage: 'failed' }).type).toBe(
      '[Projects] Load Users For Project Failure'
    );
  });

  it('should return clearSelectedProjectUsers action', () => {
    expect(fromProjects.clearSelectedProjectUsers().type).toBe('[Projects] Clear Selected Project Users');
  });

  it('should return getProject action', () => {
    expect(fromProjects.getProject('test').type).toBe('[Projects] Get Project');
  });

  it('should return getProjectSuccess action', () => {
    expect(fromProjects.getProjectSuccess({ project: undefined }).type).toBe('[Projects] Get Project Success');
  });

  it('should return getProjectFailure action', () => {
    expect(fromProjects.getProjectFailure({ errorMessage: 'failed' }).type).toBe('[Projects] Get Project Failure');
  });

  it('should return requestProject action', () => {
    expect(fromProjects.requestAccess('test').type).toBe('[Projects] Request Access');
  });

  it('should return requestAccessSuccess action', () => {
    expect(fromProjects.requestAccessSuccess().type).toBe('[Projects] Request Access Success');
  });

  it('should return requestAccessFailure action', () => {
    expect(fromProjects.requestAccessFailure({ errorMessage: 'failed' }).type).toBe('[Projects] Request Access Failure');
  });

  it('should return getFilesAndFolders action', () => {
    expect(fromProjects.getFilesAndFolders().type).toEqual('[Files And Folders] Get Files And Folders');
  });

  it('should return getFilesAndFoldersSuccess action', () => {
    expect(fromProjects.getFilesAndFoldersSuccess({ filesAndFolders: [] }).type).toEqual(
      '[Files And Folders] Get Files And Folders Success'
    );
  });

  it('should return getFilesAndFoldersFailure action', () => {
    expect(fromProjects.getFilesAndFoldersFailure({ error: 'failed' }).type).toEqual(
      '[Files And Folders] Get Files And Folders Failure'
    );
  });

  it('should return createAddress action', () => {
    expect(fromProjects.createAddress({ createAddressRequest: undefined }).type).toEqual('[Projects] Create Address');
  });

  it('should return createAddressSuccess action', () => {
    expect(fromProjects.createAddressSuccess({ uuid: 'uuid' }).type).toEqual('[Projects] Create Address Success');
  });

  it('should return createAddressFailure action', () => {
    expect(fromProjects.createAddressFailure({ errorMessage: 'failed' }).type).toEqual('[Projects] Create Address Failure');
  });

  it('should return loadAddress action', () => {
    expect(fromProjects.loadAddress({ uuid: 'uuid' }).type).toEqual('[Projects] Load Address');
  });

  it('should return loadAddressSuccess action', () => {
    expect(fromProjects.loadAddressSuccess({ addressResponse: undefined }).type).toEqual('[Projects] Load Address Success');
  });

  it('should return loadAddressFailure action', () => {
    expect(fromProjects.loadAddressFailure({ errorMessage: 'failed' }).type).toEqual('[Projects] Load Address Failure');
  });

  it('should return updateAddress action', () => {
    expect(fromProjects.updateAddress({ uuid: 'uuid', updateAddressRequest: undefined }).type).toEqual('[Projects] Update Address');
  });

  it('should return updateAddressSuccess action', () => {
    expect(fromProjects.updateAddressSuccess({ uuid: 'uuid' }).type).toEqual('[Projects] Update Address Success');
  });

  it('should return updateAddressFailure action', () => {
    expect(fromProjects.updateAddressFailure({ errorMessage: 'failed' }).type).toEqual('[Projects] Update Address Failure');
  });

  it('should return deleteAddress action', () => {
    expect(fromProjects.deleteAddress({ uuid: 'uuid' }).type).toEqual('[Projects] Delete Address');
  });

  it('should return deleteAddressSuccess action', () => {
    expect(fromProjects.deleteAddressSuccess({ uuid: 'uuid' }).type).toEqual('[Projects] Delete Address Success');
  });

  it('should return deleteAddressFailure action', () => {
    expect(fromProjects.deleteAddressFailure({ errorMessage: 'failed' }).type).toEqual('[Projects] Delete Address Failure');
  });
});
