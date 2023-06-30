import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { ProjectsConfig } from '@hcworkspace/shared/platform/projects/data-access';

@Injectable({
  providedIn: 'root',
})
export class HvacProjectsService {
  constructor(@Inject(ProjectsConfig) private projectConfig: ProjectsConfig, private httpClient: HttpClient) {}

  getAllProjects() {
    console.log('getAllProjects()', this.projectConfig);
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

  getUsersConnectLicenses() {
    return this.httpClient.get<any>(`${this.projectConfig.connectLicensesURI}/users/licenses`);
  }
}
