import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { AssemblyFolder } from '@hcworkspace/ctui/assemblies/model';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
import { AssembliesRequest } from 'libs/ctui/assemblies/model/src/lib/models/assemblies-request';
import { map } from 'rxjs/operators';
import { AssemblyFolderResponse } from './../../../../model/src/lib/models/assembly-folder-response';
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
