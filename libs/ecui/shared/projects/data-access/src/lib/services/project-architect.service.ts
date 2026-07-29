import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { ProjectArchitectDto } from '../models/dto/project-architect';
import { ProjectConfig } from '../config/project.config';

@Injectable({
  providedIn: 'root',
})
export class ProjectArchitectService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(ProjectConfig) public env: ProjectConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // projectarchitects is from the prefix of controller name, ProjectArchitectsController
    this.apiUri = `${env.projectURI}/projectarchitects`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  get(): Observable<ProjectArchitectDto[]> {
    return this.http.get<ProjectArchitectDto[]>(this.getApiUri(''), { headers: this.getHeaders() });
  }

  add(value: ProjectArchitectDto): Observable<ProjectArchitectDto> {
    return this.http.post<ProjectArchitectDto>(this.getApiUri(''), value, { headers: this.getHeaders() });
  }

  update(id: string, patch: JsonPatch): Observable<ProjectArchitectDto> {
    return this.http.patch<ProjectArchitectDto>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
