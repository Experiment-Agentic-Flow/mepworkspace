import { ProjectsConfig } from './../config/projectsConfig';
import { Inject, Injectable, OnDestroy } from '@angular/core';
import { from } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map } from 'rxjs/operators';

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
    return this.httpClient.get(`${this.projectConfig.connectURI}/projects`);
  }

  createProject(project) {
    return this.httpClient.post<any>(this.projectConfig.connectURI + "/projects", project);
  }

  getUsersConnectLicenses(){
    return this.httpClient.get<any>(`${this.projectConfig.connectURI}/users/licenses`);
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
