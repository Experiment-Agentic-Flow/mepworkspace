import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProjectDto } from '../models/dto/project';
import { ProjectItemTypes } from '../models/dto/project-item-types';
import { ConnectFolderItem } from '../models/dto/connect-folder-item';
import { ProjectDetails } from '../models/dto/project-details';
import { FolderItems } from '../models/dto/folder-items';
import { ProjectItemDto } from '../models/dto/project-item';
import { ProjectConfig } from '../config/project.config';
import { CrudService } from '@hcworkspace/ecui/utils-common';

@Injectable({
  providedIn: 'root'
})
export class ProjectService extends CrudService {
  constructor(http: HttpClient, @Inject(ProjectConfig) public env: ProjectConfig) {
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
    return this.getRequest<any[]>("connectlicenses");
  }

  // Uncomment when needed
  /*pickConnect(): Observable<ProjectDto[]> {
    return this.getRequest<ProjectDto[]>('pickconnect');
  }

  getPlaces(input: string): Observable<any> {
    return this.getRequest<any>(`places?${input}`);
  }*/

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

  getFiles(id: string): Observable<any> {
    return this.getRequest<any>(`${id}/files`);
  }

  uploadFile(id: string, formData: FormData): Observable<ConnectFolderItem> {
    return this.postForm<ConnectFolderItem>(`${id}/file`, formData);
  }

  getFile(id: string, fileId: string): Observable<Blob> {
    return this.client.get(this.getApiUri(`${id}/file?fileId=${fileId}`), { responseType: 'blob' });
  }

  deleteFile(id: string, fileId: string): Observable<any> {
    return this.deleteRequest(`${id}/file?fileId=${fileId}`);
  }

  // TODO: Delete FMS stuffs also on API
  createFolder(id: string, name: string, parentId: string): Observable<any> {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('parentId', parentId);

    const requestTarget = `${id}/folder`;
    return this.postForm<any>(requestTarget, formData);
  }

  deleteFolder(id: string, folderId: string): Observable<any> {
    const requestTarget = `${id}/folder?folderId=${folderId}`;
    return this.deleteRequest<any>(requestTarget);
  }

  getFolderItems(id: string, folderId: string): Observable<FolderItems> {
    const requestTarget = `${id}/folderitems?folderId=${folderId}`;
    return this.getRequest<FolderItems>(requestTarget);
  }

  updateItemDesc(id: string, connectId: string, desc: string, type: ProjectItemTypes): Observable<ProjectItemDto> {
    const formData = new FormData();
    formData.append('connectId', connectId);
    formData.append('desc', desc);
    formData.append('type', type.toString());

    const requestTarget = `${id}/updateitemdesc`;
    return this.postForm<ProjectItemDto>(requestTarget, formData);
  }

  renameItem(id: string, connectId: string, name: string, type: ProjectItemTypes): Observable<ConnectFolderItem> {
    const formData = new FormData();
    formData.append('connectId', connectId);
    formData.append('name', name);
    formData.append('type', type.toString());

    const requestTarget = `${id}/renameitem`;
    return this.postForm<ConnectFolderItem>(requestTarget, formData);
  }

  moveItem(id: string, connectId: string, type: ProjectItemTypes, folderId: string): Observable<ConnectFolderItem> {
    const formData = new FormData();
    formData.append('connectId', connectId);
    formData.append('type', type.toString());
    formData.append('folderId', folderId);

    const requestTarget = `${id}/moveitem`;
    return this.postForm<ConnectFolderItem>(requestTarget, formData);
  }

  selectImage(id: string, fileId: string): Observable<any> {
    const requestTarget = `${id}/selectimage?fileId=${fileId}`;
    return this.getRequest(requestTarget);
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
