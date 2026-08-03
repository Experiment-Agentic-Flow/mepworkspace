import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { ProjectDto } from '../models/dto/project';
import { ProjectDetails } from '../models/dto/project-details';
import { ProjectConfig } from '../config/project.config';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(ProjectConfig) public env: ProjectConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // projects is from the prefix of controller name, ProjectsController
    this.apiUri = `${env.projectURI}/projects`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  // Multipart upload: use only Accept-Language so the browser sets multipart/form-data (incl. boundary)
  private postForm<T>(requestTarget: string, formData: FormData): Observable<T> {
    const headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    return this.http.post<T>(this.getApiUri(requestTarget), formData, { headers });
  }

  getAllProjects(): Observable<ProjectDto[]> {
    return this.http.get<ProjectDto[]>(this.getApiUri(''), { headers: this.getHeaders() });
  }

  getById(id: string): Observable<ProjectDto> {
    return this.http.get<ProjectDto>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  update(id: string, patch: JsonPatch): Observable<ProjectDto> {
    return this.http.patch<ProjectDto>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<boolean>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  // Project specific ops
  getConfigAndProjects(): Observable<any> {
    return this.http.get<any>(this.getApiUri('configprojects'), { headers: this.getHeaders() });
  }

  getConnectLicenses(): Observable<any[]> {
    return this.http.get<any[]>(this.getApiUri('connectlicenses'), { headers: this.getHeaders() });
  }

  create(formData: FormData): Observable<ProjectDto> {
    return this.postForm<ProjectDto>('create', formData);
  }

  // Gets a project's thumbnail blob. Because UI caller isn't in the same domain of Project API, calling thumbnail endpoint will fail w/ unauthorized,
  // hence returning the blob for caller to format SafeUrl (using bypassSecurityTrustUrl)
  getThumbnail(id: string): Observable<Blob> {
    // See https://www.blexin.com/en-US/Article/Blog/Uploading-and-Downloading-files-with-Angular-and-AspNet-Core-22
    return this.http.get(this.getApiUri(`${id}/thumbnail`), { responseType: 'blob' });
  }

  setThumbnail(id: string, formData: FormData): Observable<any> {
    return this.postForm<any>(`${id}/setthumbnail`, formData);
  }

  getDetails(id: string): Observable<ProjectDetails> {
    return this.http.get<ProjectDetails>(this.getApiUri(`${id}/details`), { headers: this.getHeaders() });
  }

  // Members
  getMembers(id: string): Observable<any> {
    return this.http.get<any>(this.getApiUri(`${id}/members`), { headers: this.getHeaders() });
  }

  inviteMember(id: string, email: string): Observable<any> {
    return this.http.get<any>(this.getApiUri(`${id}/invitemember?email=${email}`), { headers: this.getHeaders() });
  }

  removeMember(id: string, userId: string): Observable<any> {
    return this.http.get<any>(this.getApiUri(`${id}/removemember?userId=${userId}`), { headers: this.getHeaders() });
  }

  changeRole(id: string, userId: string, role: string): Observable<any> {
    return this.http.get<any>(this.getApiUri(`${id}/changerole?userId=${userId}&role=${role}`), {
      headers: this.getHeaders(),
    });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
