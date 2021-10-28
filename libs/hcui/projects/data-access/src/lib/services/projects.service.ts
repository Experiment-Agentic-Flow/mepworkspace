import { ProjectsConfig } from './../config/projectsConfig';
import { Inject, Injectable, OnDestroy } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ProjectResponse } from '@hcworkspace/hcui/projects/model';

@Injectable({
  providedIn: 'root'
})
export class ProjectsService implements OnDestroy {
  isAlive = true;


  constructor(
    @Inject(ProjectsConfig) private projectConfig: ProjectsConfig,
    private httpClient: HttpClient) {
  }

  getAllProjects() {
    return this.httpClient.get<ProjectResponse[]>(`${this.projectConfig.connectURI}/projects`);
  }

  getCurrentUserRoleForAllProjects() {
    return this.httpClient.get<any[]>(`${this.projectConfig.connectURI}/projects/me`);
  }

  createProject(project) {
    //Trimble connect doesnt allow headers so cant add No-Toast-On-Error to the request
    //{ headers: { "No-Toast-On-Error" : "true" }});
    return this.httpClient.post<any>(`${this.projectConfig.connectURI}/projects`, project);
  }

  editProject(project) {
    return this.httpClient.patch<any>(`${this.projectConfig.connectURI}/projects/${project.id}`, project);
  }

  addUsersToProject(projectId, user){
    return this.httpClient.post<any>(`${this.projectConfig.connectURI}/projects/${projectId}/users`, user);
  }

  getUsersForProject(projectId: string) {
    return this.httpClient.get<any>(`${this.projectConfig.connectURI}/projects/${projectId}/users`);
  }

  removeUserFromProject(projectId: string, userId: string) {
    return this.httpClient.delete<any>(`${this.projectConfig.connectURI}/projects/${projectId}/users/${userId}`);
  }

  deleteProject(projectId: string) {
    return this.httpClient.delete<any>(`${this.projectConfig.connectURI}/projects/${projectId}`);
  }

  getUsersConnectLicenses(){
    return this.httpClient.get<any>(`${this.projectConfig.connectLicensesURI}/users/licenses`);
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
