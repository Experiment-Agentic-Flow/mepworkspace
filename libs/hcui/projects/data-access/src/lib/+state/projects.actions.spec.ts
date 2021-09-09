import * as fromProjects from './projects.actions';
import { ProjectModel, ProjectResponse } from '@hcworkspace/hcui/projects/model';

describe('Projects Actions', () => {
  it('should return loadUserProjects action', () => {
    expect(fromProjects.loadUserProjects({accountId: 'asdf'}).type).toBe(
      '[Projects] Load Customer Projects'
    );
  });

  it('should return loadUserProjectsSuccess action', () => {
    expect(fromProjects.loadUserProjectsSuccess({projects: []}).type).toBe(
      '[Projects] Load Customer Projects Success'
    );
  });

  it('should return loadUserProjectsFailure action', () => {
    expect(fromProjects.loadUserProjectsFailure({errorMessage: "failed"}).type).toBe(
      '[Projects] Load Customer Projects Failure'
    );
  });

  it('should return setCustomersConnectLicenseId action', () => {
    expect(fromProjects.setCustomersConnectLicenseId({accountId: ''}).type).toBe(
      '[Projects] Set Customers Connect License Id'
    );
  });

  it('should return setCustomersConnectLicenseIdSuccess action', () => {
    expect(fromProjects.setCustomersConnectLicenseIdSuccess({licenseId: ''}).type).toBe(
      '[Projects] Set Customers Connect License Id Success'
    );
  });

  it('should return setCustomersConnectLicenseIdFailure action', () => {
    expect(fromProjects.setCustomersConnectLicenseIdFailure({errorMessage: {}}).type).toBe(
      '[Projects] Set Customers Connect License Id Failure'
    );
  });

  it('should return createProject action', () => {
    const payload: ProjectModel = <any>{};
    expect(fromProjects.createProject(payload).type).toBe(
      '[Projects] Create Project'
    );
  });

  it('should return createProjectSuccess action', () => {
    const payload: ProjectResponse = <any>{};
    expect(fromProjects.createProjectSuccess(payload).type).toBe(
      '[Projects] Create Project Success'
    );
  });

  it('should return createProjectFailure action', () => {
    expect(fromProjects.createProjectError().type).toBe(
      '[Projects] Create Project Error'
    );
  });

  it('should return editProject action', () => {
    const payload: ProjectModel = <any>{};
    expect(fromProjects.editProject(payload).type).toBe(
      '[Projects] Edit Project'
    );
  });

  it('should return editProjectSuccess action', () => {
    const payload: ProjectResponse = <any>{};
    expect(fromProjects.editProjectSuccess(payload).type).toBe(
      '[Projects] Edit Project Success'
    );
  });

  it('should return editProjectFailure action', () => {
    expect(fromProjects.editProjectError().type).toBe(
      '[Projects] Edit Project Error'
    );
  });

  it('should return deleteProject action', () => {
    const payload: string = <any>{};
    expect(fromProjects.deleteProject(payload).type).toBe(
      '[Projects] Delete Project'
    );
  });

  it('should return deleteProjectSuccess action', () => {
    const payload: string = <any>{};
    expect(fromProjects.deleteProjectSuccess(payload).type).toBe(
      '[Projects] Delete Project Success'
    );
  });

  it('should return deleteProjectFailure action', () => {
    expect(fromProjects.deleteProjectError().type).toBe(
      '[Projects] Delete Project Error'
    );
  });

  it('should return selectProject action', () => {
    const payload: string = <any>{};
    expect(fromProjects.selectProject(payload).type).toBe(
      '[Projects] Select Project'
    );
  });

});
