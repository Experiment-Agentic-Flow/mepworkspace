import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProjectDto } from '../models/dto/project';
import { ProjectDetails } from '../models/dto/project-details';
import { ProjectConfig } from '../config/project.config';
import { CrudService } from '@hcworkspace/ecui/utils-common';

@Injectable({
  providedIn: 'root',
})
export class ProjectService extends CrudService {
  constructor(
    http: HttpClient,
    @Inject(ProjectConfig) public env: ProjectConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    super(env.projectURI, 'projects', http);
  }

  getAllProjects(): Observable<ProjectDto[]> {
    return this.get<ProjectDto[]>();
  }

  // Project specific ops
  getConnectConfig(): Observable<any> {
    return this.getRequest<any>('connectconfig');
  }

  getConfigAndProjects(): Observable<any> {
    return this.getRequest<any>('configprojects');
  }

  getConnectLicenses(): Observable<any[]> {
    return this.getRequest<any[]>('connectlicenses');
  }

  create(formData: FormData): Observable<ProjectDto> {
    return this.postForm<ProjectDto>('create', formData);
  }

  // Before deleting a project (soft or hard), deletes its estimates first

  // Gets a project's thumbnail blob. Because UI caller isn't in the same domain of Project API, calling thumbnail endpoint will fail w/ unauthorized,
  // hence returning the blob for caller to format SafeUrl (using bypassSecurityTrustUrl)
  getThumbnail(id: string): Observable<Blob> {
    // See https://www.blexin.com/en-US/Article/Blog/Uploading-and-Downloading-files-with-Angular-and-AspNet-Core-22
    return this.client.get(this.getApiUri(`${id}/thumbnail`), { responseType: 'blob' });
  }

  setThumbnail(id: string, formData: FormData): Observable<any> {
    const requestTarget = `${id}/setthumbnail`;
    return this.postForm<any>(requestTarget, formData);
  }

  getDetails(id: string): Observable<ProjectDetails> {
    return this.getRequest<ProjectDetails>(`${id}/details`);
  }

  // Members
  getMembers(id: string): Observable<any> {
    return this.getRequest<any>(`${id}/members`);
  }

  inviteMember(id: string, email: string): Observable<any> {
    return this.getRequest<any>(`${id}/invitemember?email=${email}`);
  }

  removeMember(id: string, userId: string): Observable<any> {
    return this.getRequest<any>(`${id}/removemember?userId=${userId}`);
  }

  changeRole(id: string, userId: string, role: string): Observable<any> {
    return this.getRequest<any>(`${id}/changerole?userId=${userId}&role=${role}`);
  }
}
