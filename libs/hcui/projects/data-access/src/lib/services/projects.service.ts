import { ProjectsConfig } from './../config/projectsConfig';
import { Inject, Injectable, OnDestroy } from '@angular/core';
import { from } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';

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

  ngOnDestroy() {
    this.isAlive = false;
  }
}
