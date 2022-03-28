import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Assembly, AssemblyFolder, AssemblyFolderResponse } from '@hcworkspace/ctui/assemblies/model';
import { map } from 'rxjs/operators';
import { AssembliesConfig } from '../config/assemblies.config';

@Injectable({
  providedIn: 'root',
})
export class AssembliesService {
  constructor(@Inject(AssembliesConfig) private projectConfig: AssembliesConfig, private httpClient: HttpClient) { }

  getAssembliesForFolderByParentId(parentId: string) {
    return this.httpClient.get<AssemblyFolderResponse[]>(`${this.projectConfig.customAssemblyURI}/folder/folders/${parentId}`)
      .pipe(
        map(items => {
          const newItems =
            items.map(assemblyFolder => this.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder, parentId));
          return newItems;
        }));
  }

  getAssembliesForFolderByParentPath() {
    return this.httpClient.get<AssemblyFolderResponse[]>(`${this.projectConfig.customAssemblyURI}/folder/folders`)
      .pipe(
        map(items => {
          const newItems =
            items.map(assemblyFolder => this.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder));
          return newItems;
        }));
  }

  mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder: AssemblyFolderResponse, parentId?: string): AssemblyFolder {
    return {
      Id: assemblyFolder.id,
      ParentId: parentId ? parentId : null,
      Path: assemblyFolder.path,
      FolderName: assemblyFolder.path.split('/').pop(),
      HasItems: true
    } as AssemblyFolder;
  }

  getAssembliesGridDataSource(folderId: string) {
    return this.httpClient.get<Assembly[]>(`${this.projectConfig.customAssemblyURI}/file/files/${folderId}`);
  }
}
