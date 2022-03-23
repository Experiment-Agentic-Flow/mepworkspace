import { AssembliesConfig } from './assemblies.config';
import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AssembliesRequest } from 'libs/ctui/assemblies/model/src/lib/models/assemblies-request';
import DataSource from 'devextreme/data/data_source';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';

export interface AssemblyFolder {
  Id: Number;
  ParentId: Number;
  AssemblyFolderName: String;
  HasItems?: boolean;
}
const assembliesFolders: AssemblyFolder[] = [
  {
    Id: 1,
    ParentId: -1,
    AssemblyFolderName:
      'Assemblies Head Folder looooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooong',
    HasItems: true
  },
  {
    Id: 2,
    ParentId: 1,
    AssemblyFolderName: 'Spec Driven Assemblies',
  },
  {
    Id: 3,
    ParentId: 1,
    AssemblyFolderName: 'Non-Spec Driven Assemblies',
  },
  {
    Id: 4,
    ParentId: 1,
    AssemblyFolderName: 'Custom Assemblies',
  },
  {
    Id: 5,
    ParentId: 1,
    AssemblyFolderName: 'Other Assemblies',
  },
  {
    Id: 6,
    ParentId: 3,
    AssemblyFolderName: 'Carbon',
  },
  {
    Id: 7,
    ParentId: 5,
    AssemblyFolderName: 'Emergency',
  },
  {
    Id: 8,
    ParentId: 4,
    AssemblyFolderName: 'Equipment',
  },
  {
    Id: 9,
    ParentId: 3,
    AssemblyFolderName: 'Bronze',
  },
  {
    Id: 10,
    ParentId: 2,
    AssemblyFolderName: 'LED',
  },
  {
    Id: 11,
    ParentId: 5,
    AssemblyFolderName: 'Cables',
  },
  {
    Id: 12,
    ParentId: 8,
    AssemblyFolderName: 'Equipment 1',
  },
  {
    Id: 13,
    ParentId: 10,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 36,
    ParentId: 13,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 37,
    ParentId: 36,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 38,
    ParentId: 37,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 39,
    ParentId: 38,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 40,
    ParentId: 39,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 41,
    ParentId: 40,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 42,
    ParentId: 41,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 43,
    ParentId: 42,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 44,
    ParentId: 43,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 45,
    ParentId: 44,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 46,
    ParentId: 45,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 47,
    ParentId: 46,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 48,
    ParentId: 47,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 49,
    ParentId: 48,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 50,
    ParentId: 49,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 51,
    ParentId: 50,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 52,
    ParentId: 51,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 53,
    ParentId: 52,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 54,
    ParentId: 53,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 55,
    ParentId: 54,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 56,
    ParentId: 55,
    AssemblyFolderName: 'Modular Surface Assemblies',
  },
  {
    Id: 14,
    ParentId: 10,
    AssemblyFolderName: 'Linear Surface',
  },
  {
    Id: 15,
    ParentId: 10,
    AssemblyFolderName: 'Linear Recessed',
  },
  {
    Id: 16,
    ParentId: 10,
    AssemblyFolderName: 'Outdoor',
  },
  {
    Id: 17,
    ParentId: 9,
    AssemblyFolderName: 'Bronze 1',
  },
  {
    Id: 18,
    ParentId: 9,
    AssemblyFolderName: 'Bronze 2',
  },
  {
    Id: 19,
    ParentId: 9,
    AssemblyFolderName: 'Bronze 3',
  },
  {
    Id: 20,
    ParentId: 8,
    AssemblyFolderName: 'Equipment 2',
  },
  {
    Id: 21,
    ParentId: 6,
    AssemblyFolderName: ' Carbon 1',
  },
  {
    Id: 22,
    ParentId: 6,
    AssemblyFolderName: 'Carbon 2',
  },
  {
    Id: 23,
    ParentId: 6,
    AssemblyFolderName: 'Carbon 3',
  },
  {
    Id: 24,
    ParentId: 6,
    AssemblyFolderName: 'Carbon 4',
  },
  {
    Id: 25,
    ParentId: 6,
    AssemblyFolderName: 'Carbon 5',
  },
  {
    Id: 26,
    ParentId: 5,
    AssemblyFolderName: 'Supports',
  },
  {
    Id: 27,
    ParentId: 5,
    AssemblyFolderName: 'Wiring Devices',
  },
  {
    Id: 28,
    ParentId: 6,
    AssemblyFolderName: 'Carbon Steel',
  },
  {
    Id: 29,
    ParentId: 28,
    AssemblyFolderName: 'CS 1',
  },
  {
    Id: 30,
    ParentId: 5,
    AssemblyFolderName: 'Special Wiring Devices',
  },
  {
    Id: 31,
    ParentId: 7,
    AssemblyFolderName: 'Emergency Folder 1',
  },
  {
    Id: 32,
    ParentId: 31,
    AssemblyFolderName: 'Emergency Folder 2',
  },
  {
    Id: 33,
    ParentId: 32,
    AssemblyFolderName: 'Emergency Folder 3',
  },
  {
    Id: 34,
    ParentId: 33,
    AssemblyFolderName: 'Emergency Folder 4',
  },
  {
    Id: 35,
    ParentId: 34,
    AssemblyFolderName: 'Emergency Folder 5',
  },
];

@Injectable({
  providedIn: 'root',
})
export class AssembliesService {
  constructor(@Inject(AssembliesConfig) private projectConfig: AssembliesConfig, private httpClient: HttpClient) { }

  getAssembliesForFolder0(parentId): AssemblyFolder[] {
    if (parentId === -1) {
      return this.getFirstLevelAssembliesFolder();
    }
    return assembliesFolders.filter(item => item.ParentId == parentId);
  }

  getFirstLevelAssembliesFolder(): AssemblyFolder[] {
    return assembliesFolders.filter(item => item.ParentId == -1);
  }

  getAssembliesForFolder(parentId: string) {
    return this.httpClient.get<AssemblyFolder[]>(`${this.projectConfig.customAssemblyURI}/folders/${parentId}`);
  }

  getAssembliesDataSource(requestOptions: AssembliesRequest) {
    if (!requestOptions.authorizationToken) throw new Error('invalid options: authorization token not provided');
    if (!requestOptions.folderId) throw new Error('invalid options: folder id not provided');
    const options: Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, requestOptions),
      loadUrl: `${this.projectConfig.customAssemblyURI}/file/files/${requestOptions.folderId}`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    const store = createStore(options);
    const dataSource = new DataSource({
      store: store,
      reshapeOnPush: true,
    });

    return dataSource;

  }

  private onBeforeSend(method: any, options: any, requestOptions: AssembliesRequest): any {
    options.headers = {
      Authorization: `Bearer ${requestOptions.authorizationToken}`,
    };

    return options;
  }

  private onErrorHandler(error: Error) {
   console.log(`There was an issue with the request: ${error.message}`, 'error');
  }
}
