import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { map, mergeMap } from 'rxjs/operators';
import { Observable, forkJoin, of } from 'rxjs';
import {
  AssemblyItemUi,
  AssemblyResponse,
  CreateAssemblyRequest,
  CreateAssemblyResponse,
  ItemsRequest,
  ItemsResponse,
  DesignationsResponse,
  PageResponse,
  ReplaceAssemblyRequest,
  ReplaceAssemblyResponse,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { ASSEMBLY_BASE_URI } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import { UpdateAssemblyRequest } from '../models/update-assembly-request';
import { CreateAssemblyAndItemsRequest } from '../models/create-assembly-and-items-request';

@Injectable({
  providedIn: 'root',
})
export class AssembliesService {
  constructor(
    @Inject(ASSEMBLY_BASE_URI) private assemblyBaseURI,
    private httpClient: HttpClient
  ) {}

  private getAssemblies(
    listId: string,
    pageNumber: number,
    pageSize: number = 100,
    orderBy?: string
  ): Observable<PageResponse<AssemblyResponse>> {
    let uri = `${this.assemblyBaseURI}/assemblies?listId=${listId}&pageNumber=${pageNumber}&pageSize=${pageSize}`;
    if (!!orderBy) {
      uri = uri.concat(`&orderBy=${orderBy}`);
    }
    return this.httpClient.get<PageResponse<AssemblyResponse>>(uri);
  }

  getAllAssemblies(listId: string, orderBy?: string): Observable<AssemblyResponse[]> {
    const pageNumber = 1;
    // call getassemblies for first page to get the total pages number
    return this.getAssemblies(listId, pageNumber, undefined, orderBy).pipe(
      mergeMap((firstAssembliesPage) => {
        if (!firstAssembliesPage || firstAssembliesPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstAssembliesPage.totalPages === 1) {
          return of([firstAssembliesPage]);
        }

        const assembliesRequests: Observable<PageResponse<AssemblyResponse>>[] = [];

        for (let page = 2; page <= firstAssembliesPage.totalPages; page++) {
          assembliesRequests.push(this.getAssemblies(listId, page, undefined, orderBy));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstAssembliesPage), ...assembliesRequests]);
      }),

      // extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other assemblies are added, updated or deleted in the same time, that will influence the page items resulted.
      // For example if we have pageSize=2 and items: assembly1, assembly2 and assembly3 and someone will add assembly0 while we try get the second page assembly, assembly2 will be duplicated.
      map((pageResponses: PageResponse<AssemblyResponse>[]) => {
        const duplicateValidationMethod = (assembly1: AssemblyResponse, assembly2: AssemblyResponse) => {
          return assembly1.id === assembly2.id;
        };

        return this.extractItemsFromPages(pageResponses, duplicateValidationMethod);
      })
    );
  }

  private getItems(
    assemblyId: string,
    pageNumber: number,
    pageSize: number = 100
  ): Observable<PageResponse<AssemblyItemUi>> {
    return this.httpClient.get<PageResponse<AssemblyItemUi>>(
      `${this.assemblyBaseURI}/items?assemblyId=${assemblyId}&pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
  }

  orchestrateUpdateAssembly(request: UpdateAssemblyRequest) {
    return this.httpClient.post<any>(`${this.assemblyBaseURI}/assemblyorchestrator/UpdateAssembly`, request);
  }

  orchestrateCreateAssembly(request: CreateAssemblyAndItemsRequest) {
    return this.httpClient.post<any>(`${this.assemblyBaseURI}/assemblyorchestrator/CreateAssembly`, request);
  }

  getAllItems(assemblyId: string): Observable<AssemblyItemUi[]> {
    const pageNumber = 1;
    // call getItems for first page to get the total pages number
    return this.getItems(assemblyId, pageNumber).pipe(
      mergeMap((firstItemsPage) => {
        if (!firstItemsPage || firstItemsPage.totalItems == 0) {
          return of([]);
        }

        // if it is only one page for this request then return the firts page response
        if (firstItemsPage.totalPages === 1) {
          return of([firstItemsPage]);
        }

        const itemsRequests: Observable<PageResponse<AssemblyItemUi>>[] = [];

        for (let page = 2; page <= firstItemsPage.totalPages; page++) {
          itemsRequests.push(this.getItems(assemblyId, page));
        }

        //combine all requests together, including the first page result
        return forkJoin([of(firstItemsPage), ...itemsRequests]);
      }),

      // extractItemsFromPages method checks if are duplicates in responses
      // we can have duplicates if other assemblies are added, updated or deleted in the same time, that will influence the page items resulted.
      // For example if we have pageSize=2 and items: assembly1, assembly2 and assembly3 and someone will add assembly0 while we try get the second page assembly, assembly2 will be duplicated.
      map((pageResponses: PageResponse<AssemblyItemUi>[]) => {
        const duplicateValidationMethod = (item1: AssemblyItemUi, item2: AssemblyItemUi) => {
          return item1.id === item2.id;
        };

        return this.extractItemsFromPages(pageResponses, duplicateValidationMethod);
      })
    );
  }

  private extractItemsFromPages<T extends AssemblyResponse | AssemblyItemUi>(
    pageResponses: PageResponse<T>[],
    duplicateValidation: (item1: T, item2: T) => boolean
  ): T[] {
    let itemsList: T[] = [];
    pageResponses.forEach((itemsPage: PageResponse<T>) => {
      if (itemsPage.items && itemsPage.itemCount > 0) {
        itemsPage.items.forEach((currentItem: T) => {
          let duplicateIndex = itemsList.findIndex((item) => duplicateValidation(item, currentItem));
          if (duplicateIndex != -1) {
            itemsList[duplicateIndex] = currentItem;
          } else {
            itemsList.push(currentItem);
          }
        });
      }
    });
    return itemsList;
  }

  createAssembly(request: CreateAssemblyRequest): Observable<CreateAssemblyResponse> {
    return this.httpClient.post<CreateAssemblyResponse>(`${this.assemblyBaseURI}/assemblies`, request);
  }

  editAssembly(assemblyId: string, request: ReplaceAssemblyRequest): Observable<ReplaceAssemblyResponse> {
    return this.httpClient.put<ReplaceAssemblyResponse>(`${this.assemblyBaseURI}/assemblies/${assemblyId}`, request);
  }

  deleteAssembly(assemblyId: string) {
    return this.httpClient.delete<any>(`${this.assemblyBaseURI}/assemblies/${assemblyId}`);
  }

  saveAssemblyItems(request: ItemsRequest): Observable<ItemsResponse> {
    return this.httpClient.post<ItemsResponse>(`${this.assemblyBaseURI}/items/`, request);
  }

  moveAssembly(
    assemblyHeaderId: string,
    lowerBoundId?: string,
    upperBoundId?: string,
    destinationListId?: string
  ): Observable<void> {
    const body = {
      lowerBoundId,
      upperBoundId,
      destinationListId,
    };

    return this.httpClient.post<void>(`${this.assemblyBaseURI}/assemblies/${assemblyHeaderId}/move`, body);
  }

  isDesignationInUse(designationId?: string, listIds?: string[]): Observable<boolean> {
    let params = new HttpParams();
    // Only add parameters that are not null/undefined
    if (designationId) {
      params = params.append('designationId', designationId);
    }

    if (listIds && listIds.length > 0) {
      listIds.forEach((id) => {
        params = params.append('listIds', id);
      });
    }

    return this.httpClient.get<boolean>(`${this.assemblyBaseURI}/designations/designation-in-use`, { params });
  }

  getDesignations(listId: string, descendantListIds: string[], orderBy?: string) {
    let params = new HttpParams().set('listId', listId);

    descendantListIds.forEach((id) => {
      params = params.append('descendantListIds', id);
    });

    if (orderBy) {
      params = params.set('orderBy', orderBy);
    }

    return this.httpClient.get<DesignationsResponse>(
    `${this.assemblyBaseURI}/designations/get-designations`,
    { params }
    );
  }
}
