import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ConnectLicense, ProjectResponse } from './../../../../../../platform/projects/model/src/index';
import { ProjectsConfig } from './../../../../../../platform/projects/data-access/src/index';

@Injectable({
  providedIn: 'root',
})
export class HvacProjectsService {
  constructor(@Inject(ProjectsConfig) private projectConfig: ProjectsConfig, private httpClient: HttpClient) { }

  getAllProjects() {
    return this.httpClient.get<ProjectResponse[]>(`${this.projectConfig.extendedProjectsURI}/procurementprojects`);
  }

  getCurrentUserRoleForAllProjects() {
    // This API call is required at the moment because the ExtendedProjectsService
    // doesn't have an efficient way of returning the user roles for all the projects
    return this.httpClient.get<any[]>(`${this.projectConfig.connectURI}/projects/me`);
  }

  createProject(project) {
    return this.httpClient.post<ProjectResponse>(
      `${this.projectConfig.extendedProjectsURI}/procurementprojects`,
      project
    );
  }

  getProject(projectId) {
    return this.httpClient.get<ProjectResponse>(
      `${this.projectConfig.extendedProjectsURI}/procurementprojects/${projectId}`
    );
  }

  editProject(project) {
    return this.httpClient.put<ProjectResponse>(
      `${this.projectConfig.extendedProjectsURI}/procurementprojects`,
      project
    );
  }

  addUsersToProject(projectId, user) {
    return this.httpClient.post<any>(`${this.projectConfig.extendedProjectsURI}/project/${projectId}/users`, user);
  }

  getUsersForProject(projectId: string) {
    return this.httpClient.get<any>(`${this.projectConfig.extendedProjectsURI}/project/${projectId}/users`);
  }

  removeUserFromProject(projectId: string, userId: string) {
    return this.httpClient.delete<any>(
      `${this.projectConfig.extendedProjectsURI}/project/${projectId}/users/${userId}`
    );
  }

  getConnectLicenses() {
    return this.httpClient.get<ConnectLicense[]>(`${this.projectConfig.connectLicensesURI}/users/licenses`);
  }
}
