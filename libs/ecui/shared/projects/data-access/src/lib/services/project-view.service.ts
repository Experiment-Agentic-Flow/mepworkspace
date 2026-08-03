import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { ProjectViewDto } from '../models/dto/project-view';
import { ProjectConfig } from '../config/project.config';

@Injectable({
  providedIn: 'root',
})
export class ProjectViewService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(ProjectConfig) public env: ProjectConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // projectviews is from the prefix of controller name, ProjectViewsController
    this.apiUri = `${env.projectURI}/projectviews`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  getForProject(projectId: string): Observable<ProjectViewDto[]> {
    if (projectId) {
      return this.http.get<ProjectViewDto[]>(this.getApiUri(`forproject/${projectId}`), { headers: this.getHeaders() });
    } else {
      return of([]);
    }
  }

  add(value: ProjectViewDto): Observable<ProjectViewDto> {
    return this.http.post<ProjectViewDto>(this.getApiUri(''), value, { headers: this.getHeaders() });
  }

  update(id: string, patch: JsonPatch): Observable<ProjectViewDto> {
    return this.http.patch<ProjectViewDto>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<boolean>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
