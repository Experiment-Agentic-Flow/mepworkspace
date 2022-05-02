import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Assembly, AssemblyDetail, AssemblyFolder, AssemblyFolderResponse } from '@hcworkspace/ctui/assemblies/model';
import { map } from 'rxjs/operators';
import { AssembliesConfig } from '../config/assemblies.config';

@Injectable({
  providedIn: 'root',
})
export class AssembliesService {
  constructor(@Inject(AssembliesConfig) private projectConfig: AssembliesConfig, private httpClient: HttpClient) { }

  getAssembliesForFolderByParentId(parentId: string) {
    return this.httpClient
      .get<AssemblyFolderResponse[]>(`${this.projectConfig.customAssemblyURI}/folder/folders/${parentId}`)
      .pipe(
        map((items) => {
          const newItems = items.map((assemblyFolder) =>
            this.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder, parentId)
          );
          return newItems;
        })
      );
  }

  getAssembliesForFolderByParentPath() {
    return this.httpClient.get<AssemblyFolderResponse[]>(`${this.projectConfig.customAssemblyURI}/folder/folders`).pipe(
      map((items) => {
        const newItems = items.map((assemblyFolder) => this.mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder));
        return newItems;
      })
    );
  }

  mapAssemblyFolderResponseToAssemblyFolder(assemblyFolder: AssemblyFolderResponse, parentId?: string): AssemblyFolder {
    return {
      id: assemblyFolder.id,
      parentId: parentId ? parentId : null,
      path: assemblyFolder.path,
      folderName: assemblyFolder.path.split('/').pop(),
      hasItems: true,
    } as AssemblyFolder;
  }

  getAssembliesGridDataSource(folderId: string) {
    return this.httpClient.get<Assembly[]>(`${this.projectConfig.customAssemblyURI}/file/files/${folderId}`);
  }

  getAssemblyDetails() {
    const resut: AssemblyDetail[] = [
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 10,
      },
      { itemDescription: 'Item description 2', size: '3/4', base: 'Cnt', quantity: 100 },
      { itemDescription: 'Item description 3', size: '1/4', base: 'Cnt', quantity: 400 },
      { itemDescription: 'Item description 4', size: '2/4', base: 'Cnt', quantity: 300 },
      { itemDescription: 'Item description 5', size: '1/4', base: 'Cnt', quantity: 200 },
      {
        itemDescription: 'Item description 6',
        size: '1/2',
        base: 'Cnt',
        quantity: 10,
      },
      { itemDescription: 'Item description 7', size: '3/4', base: 'Cnt', quantity: 7000 },
      { itemDescription: 'Item description 8', size: '1/4', base: 'Cnt', quantity: 6000 },
      { itemDescription: 'Item description 9', size: '3/4', base: 'Cnt', quantity: 9000 },
      { itemDescription: 'Item description 10', size: '2/4', base: 'Cnt', quantity: 8000 },
    ];
    return resut;
  }

  deleteAssembly(fileId: string, folderPath: string) {
    return this.httpClient.delete<any>(`${this.projectConfig.customAssemblyURI}/file/files/delete?fileId=${fileId}&folderPath=${folderPath}`);
  }
}
