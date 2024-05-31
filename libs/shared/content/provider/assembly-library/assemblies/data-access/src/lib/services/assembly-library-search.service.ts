import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { LengthCountAssemblyComponent, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { Observable, forkJoin, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { AssemblyLibrarySearchResponse } from '../models/assembly-library-search-response';
import { AssemblyLibraryFolderResponse } from '../models/assembly-library-folder-response';
import { LIST_MANAGER_BASE_URI } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { AssemblyLibraryDetailResponse } from '../models/assembly-library-detail-response';
import { AssembliesApi } from '../../../../api/src';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';

@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchService {
  private featureDevAssemblyItemsEnhancements: boolean = false;
  private assemblyItemsEnhancements: boolean = false;

  constructor(
    @Inject(LIST_MANAGER_BASE_URI) private listManagementBaseURI,
    private config: AssemblyLibraryDataAccessConfig,
    private httpClient: HttpClient,
    private discoverySearchService: DiscoverySearchService,
    private contentListManagerService: ContentListManagementService,
    private assembliesApi: AssembliesApi
  ) {
    this.assembliesApi.featureDevAssemblyItemsEnhancements$.subscribe((value) => {
      this.featureDevAssemblyItemsEnhancements = value;
    });

    this.assembliesApi.assemblyItemsEnhancements$.subscribe((value) => {
      this.assemblyItemsEnhancements = true;
    });
  }

  getAssembliesByKeywordSearch(
    pageNumber: number,
    resultSetsize: number,
    searchString: string
  ): Observable<AssemblyLibrarySearchResponse> {
    const searchPathUri = `${this.config.assemblyServiceURI}/Assemblies/search`;
    const params =
      new HttpParams()
        .set('description', searchString)
        .set('pageNumber', pageNumber)
        .set('pageSize', resultSetsize);

    return this.httpClient.get<any>(searchPathUri, { params }).pipe(
      map((response) => {
        const searchResponse: AssemblyLibrarySearchResponse =
        {
          totalItems: response ? response.itemCount : 0,
          items: response ? response.items.map((item) => this.mapItemToAssembly(item)) : [],
        };

        return searchResponse;
      })
    );
  }

  getRootFolders(): Observable<AssemblyLibraryFolderResponse[]> {
    let queryParams = new URLSearchParams();
    queryParams.append('Categories', 'Estimating:Assemblies');
    return this.httpClient.get<AssemblyLibraryFolderResponse[]>(
      `${this.listManagementBaseURI}/contentlist/lists?${queryParams.toString()}`
    ).pipe(map((response) => response.sort((a, b) => a.description.localeCompare(b.description))));
  }

  getFoldersByParentId(parentId: string): Observable<AssemblyLibraryFolderResponse[]> {
    let queryParams = new URLSearchParams();
    queryParams.append('Categories', 'Estimating:Assemblies');
    queryParams.append('ParentId', parentId);
    return this.httpClient.get<AssemblyLibraryFolderResponse[]>(
      `${this.listManagementBaseURI}/contentlist/lists?${queryParams.toString()}`);
  }

  getAssemblies(folderId: string, pageNumber: number, pageSize: number = 100): Observable<AssemblyLibrarySearchResponse> {
    let queryParams = new URLSearchParams();
    queryParams.append('ListId', folderId);
    queryParams.append('PageNumber', pageNumber.toString());
    queryParams.append('PageSize', pageSize.toString());
    return this.httpClient.get<any>(`${this.config.assemblyServiceURI}/assemblies?${queryParams.toString()}`).pipe(
      map((assembly) => {
        if (!assembly || assembly.totalItems == 0) {
          const emptyResponse: AssemblyLibrarySearchResponse = {
            totalItems: 0,
            items: []
          };
          return emptyResponse;
        }
        const index = (pageNumber - 1) * pageSize;
        const searchResponse: AssemblyLibrarySearchResponse = {
          totalItems: assembly.totalItems,
          items: assembly.items.map((item) => this.mapItemToAssembly(item)),
        };

        return searchResponse;
      })
    );
  }

  private mapItemToAssembly(item: { id: string, description: string }): LengthCountAssemblyDetail {
    let mappedData = <LengthCountAssemblyDetail>{};

    mappedData.assemblyId = item.id;
    mappedData.name = item.description;

    return mappedData;
  }

  getAssemblyDetails(assemblyId): Observable<any> {
    // Note: Workbench does not allow assembly to have > 100 items
    // If > 100 items is desired, follow AssembliesService paging implementation
    let pageNumber = 1;
    return forkJoin([this.getAssemblyDetail(assemblyId), this.getAssemblyItems(assemblyId, pageNumber)]).pipe(
      switchMap(([assemblyDetail, assemblyItems]) => {

        const lengthCountAssemblyDetail = {
          assemblyId: assemblyDetail.id,
          name: assemblyDetail.description,
          items: assemblyItems.items,
          totalItems: assemblyItems.totalItems,
          totalPages: assemblyItems.totalPages
        } as LengthCountAssemblyDetail

        if (!assemblyItems || assemblyItems.totalItems == 0) {
          return of(lengthCountAssemblyDetail);
        }
        return this.loadAssemblyComponentDetails(lengthCountAssemblyDetail);
      })
    );
  }

  // given an assembly, reload it components as discoveryItems and remap
  loadAssemblyComponentDetails(assembly: LengthCountAssemblyDetail): Observable<LengthCountAssemblyDetail> {

    if (this.assemblyItemsEnhancements) {
      const itemsListTopaz = assembly.items.filter(item => item.source === "topaz");
      const itemListTopazIds = itemsListTopaz.map((item) => item.sourceId);
      const itemsListContentList = assembly.items.filter(item => item.source === "contentlistmanager");
      const itemsListContentListIds = itemsListContentList.map((item) => item.sourceId);

      var topazObs = this.discoverySearchService.getMultipleItemsDetails(itemListTopazIds).pipe(
        map((items) => {
          return this.mapTopazItemDetailsToAssemblyComponents(items, itemsListTopaz);
        })
      );

      let contentListObs = this.contentListManagerService.getItemsByIds(itemsListContentListIds).pipe(
        map((itemsResponse) => {

          if (!itemsResponse || itemsResponse.missingCount === itemsResponse.requestedCount) {
            return [];
          }
          console.log("first"+itemsResponse);
          console.log("second"+itemsResponse.items[0]);
          let mappedItems = this.mapContenItemDetailsToAssemblyComponents(itemsResponse.items, itemsListContentList);
          return mappedItems;
        }));
      return forkJoin([topazObs, contentListObs]).pipe(map(([topazItems, contentListItems]) => {
        assembly.items = [...topazItems, ...contentListItems];
        return assembly;
      }));

    } else {
      const itemsList = assembly.items.map((item) => item.sourceId);
      return this.discoverySearchService.getMultipleItemsDetails(itemsList).pipe(
        map((items) => {
          assembly.items = this.mapTopazItemDetailsToAssemblyComponents(items, assembly.items);
          return assembly;
        })
      );
    }
  }

  mapTopazItemDetailsToAssemblyComponents(
    disoveryItems: DiscoveryItemResponse[],
    components: LengthCountAssemblyComponent[]
  ): LengthCountAssemblyComponent[] {
    return components.map((component) => {
      // NOTE: This comment and the line that follows will be obsolete soon
      // As all assemblies in Assembly library are count, this needs to be count, regardless of it the component measure type is length
      component.calculationType = 'Count';

      return discoveryItemMapper.mapFromDiscoveryItemResponse(
        disoveryItems.find((x) => x.componentId === component.sourceId),
        component
      );
    });
  }


  mapContenItemDetailsToAssemblyComponents(
    contentListItems: ContentListItem[],
    components: LengthCountAssemblyComponent[]
  ) {
    return components.map((component) => {
      // NOTE: This comment and the line that follows will be obsolete soon
      // As all assemblies in Assembly library are count, this needs to be count, regardless of it the component measure type is length
      return this.convertContentListItemToAssemblyComponent(
        contentListItems.find((x) => x.id === component.sourceId),
        component
      );
    });
  }

  convertContentListItemToAssemblyComponent(contentListItem: ContentListItem, item: LengthCountAssemblyComponent): LengthCountAssemblyComponent {
    return {
      ...item,
      calculationType: "Count",
      //TODO: this will be used for get correct calculation type after the support for length/count will be enable 
      //contentListItem.itemProps.measureType.toLowerCase() === ItemMeasureType.Count.toLowerCase() ? ItemMeasureType.Count : ItemMeasureType.Length,
      componentName: contentListItem.itemProps.size,
      quantity: contentListItem.itemProps.laborQuantity,
      catalogNumber: contentListItem.itemProps.catalogNumber,
      productName: contentListItem.description,
      pricing: contentListItem.itemProps.unitPrice,
      labor: contentListItem.itemProps.laborHours,
      

      //TODO: Ask if catalog should be set here or not 
    }
  }

  getAssemblyDetail(assemblyId: string): Observable<AssemblyLibraryDetailResponse> {
    return this.httpClient.get<any>(`${this.config.assemblyServiceURI}/assemblies/${assemblyId}`);
  }

  getAssemblyItems(assemblyId: string, pageNumber: number, pageSize: number = 100): Observable<LengthCountAssemblyDetail> {
    let queryParams = new URLSearchParams();
    queryParams.append('AssemblyId', assemblyId);
    queryParams.append('PageNumber', pageNumber.toString());
    queryParams.append('PageSize', pageSize.toString());
    return this.httpClient.get<any>(`${this.config.assemblyServiceURI}/items?${queryParams.toString()}`);
  }
}