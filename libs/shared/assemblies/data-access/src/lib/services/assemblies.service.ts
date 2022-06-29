import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Assembly, AssemblyItem, AssemblyFolder, AssemblyFolderResponse } from '@hcworkspace/shared/assemblies/model';
import { of } from 'rxjs';
import { map } from 'rxjs/operators';
import { AssembliesConfig } from '../config/assemblies.config';

@Injectable({
  providedIn: 'root',
})
export class AssembliesService {
  constructor(@Inject(AssembliesConfig) private assembliesConfig: AssembliesConfig, private httpClient: HttpClient) { }

  createFolderStructure() {
    return this.httpClient.post(`${this.assembliesConfig.assetURI}/folder/folders/create-structure`, {});
  }

  getFoldersByParentId(parentId: string) {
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
        base: 'Length',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 3',
        size: '1/2',
        base: 'Length',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 4',
        size: '3/4',
        base: 'Length',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 5',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 6',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 7',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 8',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 9',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 10',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 11',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 12',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 13',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 14',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 15',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 16',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 17',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 18',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 19',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 20',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 21',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 22',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 23',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 24',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 25',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 26',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 27',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 28',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
      {
        itemDescription: 'Item description 29',
        size: '1/2',
        base: 'Cnt',
        quantity: 5,
        price: 250,
        labor: 12,
        priceLaborUnit: 10,
      },
      {
        itemDescription: 'Item description 30',
        size: '3/4',
        base: 'Cnt',
        quantity: 22,
        price: 1500,
        labor: 225,
        priceLaborUnit: 100,
      },
    ];
    return of(resut);
  }

  deleteAssembly(fileId: string) {
    return this.httpClient.delete<any>(`${this.assembliesConfig.assetURI}/file/files/delete?fileId=${fileId}`);
  }

  deleteAssembliesFolder(folderId: string) {
    return this.httpClient.delete<any>(`${this.assembliesConfig.assetURI}/folder/folders/delete?folderId=${folderId}`);
  }

  addNewFolder(folderName: string, parentFolderId: string) {
    return this.httpClient.post<AssemblyFolderResponse>(`${this.assembliesConfig.assetURI}/folder/folders/create`, { folderName: folderName, parentFolderId: parentFolderId }).pipe(
      map((item) => {
        const newItem = this.mapAssemblyFolderResponseToAssemblyFolder(item, parentFolderId);
        return newItem;
      })
    );
  }
}
