import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Assembly, AssemblyItem, AssemblyFolder, AssemblyFolderResponse } from '@hcworkspace/shared/assemblies/model';
import { map } from 'rxjs/operators';
import { AssembliesConfig } from '../config/assemblies.config';

@Injectable({
  providedIn: 'root',
})
export class AssembliesService {
  constructor(@Inject(AssembliesConfig) private assembliesConfig: AssembliesConfig, private httpClient: HttpClient) { }

  getAssembliesForFolderByParentId(parentId: string) {
    return this.httpClient
      .get<AssemblyFolderResponse[]>(`${this.assembliesConfig.assetURI}/folder/folders/${parentId}`)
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
    return this.httpClient.get<AssemblyFolderResponse[]>(`${this.assembliesConfig.assetURI}/folder/folders`).pipe(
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
    return this.httpClient.get<Assembly[]>(`${this.assembliesConfig.assetURI}/file/files/${folderId}`);
  }

  getAssemblyItems() {
    const resut: AssemblyItem[] = [
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 1',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 2',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
    ];
    return resut;
  }

  deleteAssembly(fileId: string) {
    return this.httpClient.delete<any>(`${this.assembliesConfig.assetURI}/file/files/delete?fileId=${fileId}`);
  }
}
