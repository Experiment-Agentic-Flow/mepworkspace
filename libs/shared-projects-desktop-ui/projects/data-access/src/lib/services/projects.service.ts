import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { ProjectsConfig } from '@hcworkspace/shared/projects/data-access';

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  constructor(@Inject(ProjectsConfig) private projectConfig: ProjectsConfig, private httpClient: HttpClient) {}

  getAllProjects() {
    return this.httpClient.get<ProjectResponse[]>(`${this.projectConfig.extendedProjectsURI}/procurementprojects`);
  }

  getCurrentUserRoleForAllProjects() {
    //TODO - why do we have both this method and getAllProjects
    //SS - My opinion is that /procurementsprojects should return directly what we need, we should not have direct calls to TC
    return this.httpClient.get<any[]>(`${this.projectConfig.connectURI}/projects/me`);
  }

  createProject(project) {
    return this.httpClient.post<ProjectResponse>(`${this.projectConfig.extendedProjectsURI}/procurementprojects`, project);
  }

  getProject(projectId) {
    return this.httpClient.get<ProjectResponse>(`${this.projectConfig.extendedProjectsURI}/procurementprojects/${projectId}`);
  }

  editProject(project) {
    return this.httpClient.put<ProjectResponse>(`${this.projectConfig.extendedProjectsURI}/procurementprojects`, project);
  }

  addUsersToProject(projectId, user) {
    return this.httpClient.post<any>(`${this.projectConfig.extendedProjectsURI}/project/${projectId}/users`, user);
  }

  getUsersForProject(projectId: string) {
    return this.httpClient.get<any>(`${this.projectConfig.extendedProjectsURI}/project/${projectId}/users`);
  }

  removeUserFromProject(projectId: string, userId: string) {
    return this.httpClient.delete<any>(`${this.projectConfig.extendedProjectsURI}/project/${projectId}/users/${userId}`);
  }

  deleteProject(projectId: string) {
    return this.httpClient.delete<any>(`${this.projectConfig.extendedProjectsURI}/procurementprojects/${projectId}`);
  }
}
