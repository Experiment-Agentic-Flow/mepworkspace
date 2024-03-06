import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ConnectLicense, ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { ProjectsConfig } from '@hcworkspace/shared/platform/projects/data-access';
import { PROCUREMENT_MANAGER_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

@Injectable({
  providedIn: 'root'
})
export class ProcurementProjectsService {
  constructor(@Inject(ProjectsConfig) private projectConfig: ProjectsConfig,
              @Inject(PROCUREMENT_MANAGER_BASE_URI) private procurementManagerBaseURI: string,
              private httpClient: HttpClient
  ) {
  }

  getAllProjects() {
    return this.httpClient.get<ProjectResponse[]>(`${this.projectConfig.extendedProjectsURI}/procurementprojects`);
  }

  getCurrentUserRoleForAllProjects() {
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

  deleteProject(projectId: string) {
    return this.httpClient.delete<any>(`${this.projectConfig.extendedProjectsURI}/procurementprojects/${projectId}`);
  }

  assignProject(bomId: string, projectId: string) {
    return this.httpClient.patch<any>(
      `${this.procurementManagerBaseURI}/v2/boms/${bomId}`,
      [{ op: 'add', path: '/ProjectId', value: projectId }]
    );
  }

  getConnectLicenses() {
    return this.httpClient.get<ConnectLicense[]>(`${this.projectConfig.connectLicensesURI}/users/licenses`);
  }
}
