import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProjectTypeDto } from '../models/dto/project-type';
import { ProjectConfig } from '../config/project.config';

@Injectable({
  providedIn: 'root',
})
export class ProjectTypeService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(ProjectConfig) public env: ProjectConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // projecttypes is from the prefix of controller name, ProjectTypesController
    this.apiUri = `${env.projectURI}/projecttypes`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  getAllProjectTypes(): Observable<ProjectTypeDto[]> {
    return this.http.get<ProjectTypeDto[]>(this.getApiUri(''), { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
