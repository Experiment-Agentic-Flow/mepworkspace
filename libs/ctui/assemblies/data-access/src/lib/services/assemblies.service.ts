import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Assembly, AssemblyFolder, AssemblyFolderResponse } from '@hcworkspace/ctui/assemblies/model';
import { map } from 'rxjs/operators';
import { AssembliesConfig } from './assemblies.config';

@Injectable({
  providedIn: 'root',
})
export class AssembliesService {
  constructor(@Inject(AssembliesConfig) private projectConfig: AssembliesConfig, private httpClient: HttpClient) { }

  getAssembliesForFolder(parent: string) {
    if (parent == 'mst') {
      return this.getAssembliesForFolderByParentPath(parent);
    }
    return this.getAssembliesForFolderByParentId(parent);
  }

  getAssembliesForFolderByParentId(parentId: string) {
    return this.httpClient.get<any[]>(`${this.projectConfig.customAssemblyURI}/folder/folders/${parentId}`)
      .pipe(map(items => {
        const newItems =
          items.map(assemblyFolder => this.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder, parentId));
        return newItems;
      }));
  }

  getAssembliesForFolderByParentPath(parentPath: string) {
    return this.httpClient.get<any[]>(`${this.projectConfig.customAssemblyURI}/folder/folders?path=${parentPath}`)
      .pipe(map(items => {
        const newItems =
          items.map(assemblyFolder => this.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder));
        return newItems;
      }));
  }

  mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder: AssemblyFolderResponse, parentId?: string): AssemblyFolder {
    return {
      Id: assemblyFolder.id,
      ParentId: parentId,
      Path: assemblyFolder.path,
      FolderName: assemblyFolder.path.split('/').pop(),
      HasItems: true
    } as AssemblyFolder;
  }

  getAssembliesGridDataSource(folderId : string) {
    return this.httpClient.get<Assembly[]>(`${this.projectConfig.customAssemblyURI}/file/files/${folderId}`);
  }
}
