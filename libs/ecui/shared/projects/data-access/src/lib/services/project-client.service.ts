import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { ProjectClientDto } from '../models/dto/project-client';
import { ProjectConfig } from '../config/project.config';

@Injectable({
  providedIn: 'root',
})
export class ProjectClientService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(ProjectConfig) public env: ProjectConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // projectclients is from the prefix of controller name, ProjectClientsController
    this.apiUri = `${env.projectURI}/projectclients`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  get(): Observable<ProjectClientDto[]> {
    return this.http.get<ProjectClientDto[]>(this.getApiUri(''), { headers: this.getHeaders() });
  }

  add(value: ProjectClientDto): Observable<ProjectClientDto> {
    return this.http.post<ProjectClientDto>(this.getApiUri(''), value, { headers: this.getHeaders() });
  }

  update(id: string, patch: JsonPatch): Observable<ProjectClientDto> {
    return this.http.patch<ProjectClientDto>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
