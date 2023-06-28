import { AssembliesConfig } from '../config/assemblies.config';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { filter, map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import {
  Assembly,
  AssemblyFolder,
  AssemblyFolderResponse,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';

@Injectable({
  providedIn: 'root',
})
export class AssembliesService {
  constructor(@Inject(AssembliesConfig) private assembliesConfig: AssembliesConfig, private httpClient: HttpClient) {}

  createFolderStructure(): Observable<AssemblyFolder[]> {
    const subFolders = this.getIndustriesSubFolders();
    return this.httpClient
      .post<AssemblyFolderResponse[]>(`${this.assembliesConfig.assetURI}/folders/create-structure`, { subFolders })
      .pipe(
        map((items) => {
          const newItems = items.map((assemblyFolder) =>
            this.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder, null)
          );
          return newItems;
        })
      );
  }

  getRootFolders(): Observable<AssemblyFolder[]> {
    const subFolders = this.getIndustriesSubFolders();

    let params = new HttpParams();
    subFolders.forEach((subfolder) => {
      params = params.append('SubFolders', subfolder);
    });

    return this.httpClient
      .get<AssemblyFolderResponse[]>(`${this.assembliesConfig.assetURI}/folders/root-folders`, { params })
      .pipe(
        map((items) => {
          let newItems: AssemblyFolder[] = [];
          if (items) {
            newItems = items.map((assemblyFolder) =>
              this.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder, null)
            );
          }
          return newItems;
        })
      );
  }

  private getIndustriesSubFolders(): string[] {
    return [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.HVAC];
  }

  getFoldersByParentId(parentId: string): Observable<AssemblyFolder[]> {
    return this.httpClient.get<AssemblyFolderResponse[]>(`${this.assembliesConfig.assetURI}/folders/${parentId}`).pipe(
      map((items) => {
        const newItems = items.map((assemblyFolder) =>
          this.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder, parentId)
        );
        return newItems;
      })
    );
  }

  mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder: AssemblyFolderResponse, parentId?: string): AssemblyFolder {
    return {
      id: assemblyFolder.id,
      parentId: parentId ? parentId : null,
      path: assemblyFolder.path,
      folderName: assemblyFolder.name,
      hasItems: true,
    } as AssemblyFolder;
  }

  getAssemblies(folderId: string) {
    return this.httpClient.get<Assembly[]>(`${this.assembliesConfig.assetURI}/files/folder/${folderId}`);
  }

  deleteAssembly(fileId: string) {
    return this.httpClient.delete<any>(`${this.assembliesConfig.assetURI}/files/${fileId}`);
  }

  duplicateAssembly(fileId: string) {
    return this.httpClient
      .post<Assembly>(`${this.assembliesConfig.assetURI}/files/duplicate`, {
        fileId: fileId,
      })
      .pipe(
        map((item) => {
          return item;
        })
      );
  }

  deleteAssembliesFolder(folderId: string) {
    return this.httpClient.delete<any>(`${this.assembliesConfig.assetURI}/folders?folderId=${folderId}`);
  }

  addNewFolder(folderName: string, parentFolderId: string) {
    return this.httpClient
      .post<AssemblyFolderResponse>(`${this.assembliesConfig.assetURI}/folders`, {
        folderName,
        parentFolderId,
      })
      .pipe(
        map((item) => {
          const newItem = this.mapAssemblyFolderResponseToAssemblyFolder(item, parentFolderId);
          return newItem;
        })
      );
  }

  editFolder(id: string, folderName: string, parentFolderId: string) {
    return this.httpClient
      .put<AssemblyFolderResponse>(`${this.assembliesConfig.assetURI}/folders/rename`, {
        id,
        folderName,
        parentFolderId,
      })
      .pipe(
        map((item) => {
          const newItem = this.mapAssemblyFolderResponseToAssemblyFolder(item, parentFolderId);
          return newItem;
        })
      );
  }

  moveAssembly(assemblyId: string, destinationFolderId: string) {
    return this.httpClient.put<number>(`${this.assembliesConfig.assetURI}/files`, {
      fileId: assemblyId,
      parentFolderId: destinationFolderId,
    });
  }

  //folder name needed for validating name uniqueness in the destination folder
  moveFolder(folderId: string, folderName: string, destinationFolderId: string) {
    return this.httpClient
      .put<AssemblyFolderResponse>(`${this.assembliesConfig.assetURI}/folders/move`, {
        folderName: folderName,
        id: folderId,
        parentId: destinationFolderId,
      })
      .pipe(
        map((item) => {
          const newItem = this.mapAssemblyFolderResponseToAssemblyFolder(item, destinationFolderId);
          return newItem;
        })
      );
  }
}
