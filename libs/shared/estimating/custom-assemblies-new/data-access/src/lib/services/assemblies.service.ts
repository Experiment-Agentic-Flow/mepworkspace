import { AssembliesConfig } from '../config/assemblies.config';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import {
  Assembly,
  UiContentList,
  AssemblyListResponse,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

@Injectable({
  providedIn: 'root',
})
export class AssembliesService {
  constructor(@Inject(AssembliesConfig) private assembliesConfig: AssembliesConfig, private httpClient: HttpClient) {}

  getAssemblies(listId: string) {
    return this.httpClient.get<Assembly[]>(`${this.assembliesConfig.assetURI}/files/list/${listId}`);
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

  deleteAssembliesList(listId: string) {
    return this.httpClient.delete<any>(`${this.assembliesConfig.assetURI}/lists?listId=${listId}`);
  }

  moveAssembly(assemblyId: string, destinationListId: string) {
    return this.httpClient.put<number>(`${this.assembliesConfig.assetURI}/files`, {
      fileId: assemblyId,
      parentListId: destinationListId,
    });
  }
}
