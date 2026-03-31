import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  ConnectFileVersion,
  ConnectLicense,
  FileProcessingStatus,
  ProjectResponse,
  ValidFileProcessingFormats,
} from '@hcworkspace/shared/platform/projects/model';
import { map, Observable } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';
import { ProjectsConfig } from './../config/projectsConfig';

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  constructor(
    @Inject(ProjectsConfig) private projectConfig: ProjectsConfig,
    private httpClient: HttpClient
  ) {}

  getAllProjects() {
    // https://app.swaggerhub.com/apis/Trimble-Connect/tcps/2.0#/Projects/ListallProjects
    return this.httpClient.get<ProjectResponse[]>(`${this.projectConfig.connectURI}/projects?fullyLoaded=false`);
  }

  getFullyLoadedProjects() {
    // https://app.swaggerhub.com/apis/Trimble-Connect/tcps/2.0#/Projects/ListallProjects
    return this.httpClient.get<ProjectResponse[]>(`${this.projectConfig.connectURI}/projects?fullyLoaded=true`);
  }

  getCurrentUserRoleForAllProjects() {
    return this.httpClient.get<{ id: string; role: string }[]>(`${this.projectConfig.connectURI}/projects/me`);
  }

  createProject(project) {
    return this.httpClient.post<ProjectResponse>(`${this.projectConfig.connectURI}/projects`, project);
  }

  // this endpoint is not used for the SDK implementation, but it's required to be implemented
  // because this service is the interface that is used also for procurement project
  // where this method is needed in order to fetch the project with the pset from the backend
  getProject(projectId) {
    return this.httpClient.get<ProjectResponse>(`${this.projectConfig.connectURI}/projects/${projectId}`);
  }

  editProject(project) {
    return this.httpClient.patch<ProjectResponse>(`${this.projectConfig.connectURI}/projects/${project.id}`, project);
  }

  addUsersToProject(projectId, user) {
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

  getFilesAndFolders(projectId: string) {
    return this.httpClient.get<{ items: FSObject[] }>(
      `${this.projectConfig.connectURI}/files/fs/snapshot?projectId=${projectId}`
    );
  }

  public getFileProcessingStatus(fileId: string, format: ValidFileProcessingFormats): Observable<FileProcessingStatus> {
    return this.httpClient
      .get<{ status: number }>(`${this.projectConfig.connectURI}/files/${fileId}/status?format=${format}`)
      .pipe(map((res) => ({ fileId, status: res.status })));
  }

  public getFileVersions(fileId: string): Observable<ConnectFileVersion[]> {
    // https://app.swaggerhub.com/apis/Trimble-Connect/tcps-int/2.0#/Files/GetversionsofaFile
    // TC returns a plain array (not wrapped in {items:[]})
    return this.httpClient
      .get<ConnectFileVersion[]>(`${this.projectConfig.connectURI}/files/${fileId}/versions`);
  }

  getConnectLicenses() {
    return this.httpClient.get<ConnectLicense[]>(`${this.projectConfig.connectLicensesURI}/users/licenses`);
  }
}
