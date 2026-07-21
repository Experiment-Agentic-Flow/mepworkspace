import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  LengthCountAssemblyComponent,
  LengthCountAssemblyDetail,
  AssemblyItemSourceType,
} from '@hcworkspace/shared/content/provider/model';
import { DiscoverySearchService } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/estimating/content/topaz/model';
import { discoveryItemMapper } from '@hcworkspace/shared/estimating/content/topaz/util';
import { Observable, forkJoin, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { AssemblyLibrarySearchResponse } from '../models/assembly-library-search-response';
import { AssemblyLibraryFolderResponse } from '../models/assembly-library-folder-response';
import { ASSEMBLY_BASE_URI } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import { AssemblyLibraryDetailResponse } from '../models/assembly-library-detail-response';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';

@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchService {
  constructor(
    @Inject(LIST_MANAGEMENT_BASE_URI) private listManagementBaseURI,
    @Inject(ASSEMBLY_BASE_URI) private assemblyBaseURI,
    private httpClient: HttpClient,
    private discoverySearchService: DiscoverySearchService,
    private contentListManagerService: ContentListManagementService
  ) {}

  getAssembliesByKeywordSearch(
    pageNumber: number,
    resultSetsize: number,
    searchString: string
  ): Observable<AssemblyLibrarySearchResponse> {
    const searchPathUri = `${this.assemblyBaseURI}/Assemblies/search`;
    const params = new HttpParams()
      .set('description', searchString)
      .set('pageNumber', pageNumber)
      .set('pageSize', resultSetsize);

    return this.httpClient.get<any>(searchPathUri, { params }).pipe(
      map((response) => {
        const searchResponse: AssemblyLibrarySearchResponse = {
          totalItems: response ? response.totalItems : 0,
          items: response ? response.items.map((item) => this.mapItemToAssembly(item)) : [],
        };

        return searchResponse;
      })
    );
  }

  getSeededAssembliesByKeywordSearch(
    pageNumber: number,
    resultSetsize: number,
    searchString: string
  ): Observable<AssemblyLibrarySearchResponse> {
    const searchPathUri = `${this.assemblyBaseURI}/seededassemblies/search`;
    const params = new HttpParams()
      .set('description', searchString)
      .set('pageNumber', pageNumber)
      .set('pageSize', resultSetsize);

    return this.httpClient.get<any>(searchPathUri, { params }).pipe(
      map((response) => {
        const searchResponse: AssemblyLibrarySearchResponse = {
          totalItems: response ? response.totalItems : 0,
          items: response ? response.items.map((item) => this.mapItemToAssembly(item)) : [],
        };

        return searchResponse;
      })
    );
  }

  getRootFolders(
    categories: string[],
    orderBy?: string,
    entityId?: string
  ): Observable<AssemblyLibraryFolderResponse[]> {
    let queryParams = new URLSearchParams();
    categories.forEach((category) => queryParams.append('Categories', category));

    if (!!orderBy) {
      queryParams.append('OrderBy', orderBy);
    }

    if (!!entityId) {
      queryParams.append('EntityId', entityId);
    }

    return this.httpClient
      .get<AssemblyLibraryFolderResponse[]>(`${this.listManagementBaseURI}/contentlist/lists?${queryParams.toString()}`)
      .pipe(
        map((response) => {
          if (!orderBy) {
            return response.sort((a, b) => a.description.localeCompare(b.description));
          }
          return response;
        })
      );
  }

  getFoldersByParentId(
    parentId: string,
    categories: string[],
    orderBy?: string,
    entityId?: string
  ): Observable<AssemblyLibraryFolderResponse[]> {
    let queryParams = new URLSearchParams();
    categories.forEach((category) => queryParams.append('Categories', category));
    queryParams.append('ParentId', parentId);

    if (!!orderBy) {
      queryParams.append('OrderBy', orderBy);
    }

    if (!!entityId) {
      queryParams.append('EntityId', entityId);
    }

    return this.httpClient.get<AssemblyLibraryFolderResponse[]>(
      `${this.listManagementBaseURI}/contentlist/lists?${queryParams.toString()}`
    );
  }

  getAssemblies(
    folderId: string,
    pageNumber: number,
    pageSize: number = 100,
    orderBy?: string
  ): Observable<AssemblyLibrarySearchResponse> {
    let queryParams = new URLSearchParams();
    queryParams.append('ListId', folderId);
    queryParams.append('PageNumber', pageNumber.toString());
    queryParams.append('PageSize', pageSize.toString());

    if (!!orderBy) {
      queryParams.append('OrderBy', orderBy);
    }

    return this.httpClient.get<any>(`${this.assemblyBaseURI}/assemblies?${queryParams.toString()}`).pipe(
      map((assembly) => {
        if (!assembly || assembly.totalItems == 0) {
          const emptyResponse: AssemblyLibrarySearchResponse = {
            totalItems: 0,
            items: [],
          };
          return emptyResponse;
        }
        const searchResponse: AssemblyLibrarySearchResponse = {
          totalItems: assembly.totalItems,
          items: assembly.items.map((item) => this.mapItemToAssembly(item)),
        };

        return searchResponse;
      })
    );
  }

  getSeededAssemblies(
    folderId: string,
    pageNumber: number,
    pageSize: number = 100,
    orderBy?: string
  ): Observable<AssemblyLibrarySearchResponse> {
    let queryParams = new URLSearchParams();
    queryParams.append('ListId', folderId);
    queryParams.append('PageNumber', pageNumber.toString());
    queryParams.append('PageSize', pageSize.toString());

    if (!!orderBy) {
      queryParams.append('OrderBy', orderBy);
    }

    return this.httpClient.get<any>(`${this.assemblyBaseURI}/seededassemblies?${queryParams.toString()}`).pipe(
      map((assembly) => {
        if (!assembly || assembly.totalItems == 0) {
          const emptyResponse: AssemblyLibrarySearchResponse = {
            totalItems: 0,
            items: [],
          };
          return emptyResponse;
        }
        const searchResponse: AssemblyLibrarySearchResponse = {
          totalItems: assembly.totalItems,
          items: assembly.items.map((item) => this.mapItemToAssembly(item)),
        };

        return searchResponse;
      })
    );
  }

  private mapItemToAssembly(item: {
    id: string;
    description: string;
    assemblyType: string;
    assemblyCategory: AssemblyCategory;
    key: string;
  }): LengthCountAssemblyDetail {
    let mappedData = <LengthCountAssemblyDetail>{};

    mappedData.assemblyId = item.id;
    mappedData.name = item.description;
    mappedData.assemblyType = item.assemblyType;
    mappedData.assemblyCategory = item.assemblyCategory;
    mappedData.key = item.key;

    return mappedData;
  }

  getAssemblyDetails(assemblyId): Observable<any> {
    // Note: Workbench does not allow assembly to have > 100 items
    // If > 100 items is desired, follow AssembliesService paging implementation
    let pageNumber = 1;
    return this.processAssemblyDetails(
      this.getAssemblyDetail(assemblyId),
      this.getAssemblyItems(assemblyId, pageNumber)
    );
  }

  getAssemblySeededDetails(assemblyId): Observable<any> {
    let pageNumber = 1;
    return this.processAssemblyDetails(
      this.getAssemblySeededDetail(assemblyId),
      this.getAssemblyItemsSeeded(assemblyId, pageNumber)
    );
  }

  private processAssemblyDetails(
    assemblyDetail$: Observable<any>,
    assemblyItems$: Observable<LengthCountAssemblyDetail>
  ): Observable<any> {
    return forkJoin([assemblyDetail$, assemblyItems$]).pipe(
      switchMap(([assemblyDetail, assemblyItems]) => {
        const lengthCountAssemblyDetail = {
          assemblyId: assemblyDetail.id,
          assemblyCategory: assemblyDetail.assemblyCategory,
          assemblyType: assemblyDetail.assemblyType,
          name: assemblyDetail.description,
          items: assemblyItems?.items || [],
          totalItems: assemblyItems?.totalItems || 0,
          totalPages: assemblyItems?.totalPages || 0,
          designationKey: assemblyDetail.key,
        } as LengthCountAssemblyDetail;

        if (!assemblyItems || assemblyItems.totalItems == 0) {
          return of(lengthCountAssemblyDetail);
        }
        return this.loadAssemblyComponentDetails(lengthCountAssemblyDetail);
      })
    );
  }

  // given an assembly, reload it components as discoveryItems and remap
  loadAssemblyComponentDetails(assembly: LengthCountAssemblyDetail): Observable<LengthCountAssemblyDetail> {
    // topaz items list
    const topazItems = assembly.items.filter((item) => item.source.toLowerCase() === AssemblyItemSourceType.Topaz);
    const topazItemIds = topazItems.map((item) => item.sourceId);

    // items from content list manager
    const contentListItems = assembly.items.filter(
      (item) => item.source.toLowerCase() === AssemblyItemSourceType.ContentListManager
    );
    const contentListItemIds =
      contentListItems && contentListItems.length > 0 ? contentListItems.map((item) => item.sourceId) : [];

    let topazObs = of([]);
    if (topazItemIds.length && topazItemIds.length > 0) {
      topazObs = this.discoverySearchService.getMultipleItemsDetails(topazItemIds).pipe(
        map((topazItemsResponse) => {
          if (!topazItemsResponse || topazItemsResponse.length === 0) {
            return [];
          }
          return this.mapTopazItemDetailsToAssemblyComponents(topazItemsResponse, topazItems);
        })
      );
    }

    let contentListObs = of([]);
    if (contentListItemIds && contentListItemIds.length > 0) {
      contentListObs = this.contentListManagerService.getItemsByIds(contentListItemIds).pipe(
        map((itemsResponse) => {
          if (
            !itemsResponse ||
            itemsResponse.missingCount === itemsResponse.requestedCount ||
            itemsResponse.items.length === 0
          ) {
            return [];
          }
          return this.mapContentItemDetailsToAssemblyComponents(itemsResponse.items, contentListItems);
        })
      );
    }
    return forkJoin([topazObs, contentListObs]).pipe(
      map(([topazItems, contentListItems]) => {
        assembly.items = [...topazItems, ...contentListItems];
        return assembly;
      })
    );
  }

  mapTopazItemDetailsToAssemblyComponents(
    disoveryItems: DiscoveryItemResponse[],
    components: LengthCountAssemblyComponent[]
  ): LengthCountAssemblyComponent[] {
    return components.map((component) => {
      // NOTE: This comment and the line that follows will be obsolete soon
      // As all assemblies in Assembly library are count, this needs to be count, regardless of it the component measure type is length
      component.calculationType = 'Count';

      let lengthCountAssemblyComponent = discoveryItemMapper.mapFromDiscoveryItemResponse(
        disoveryItems.find((x) => x.componentId === component.sourceId),
        component
      );

      //HON-27770 - Temporary fix until assemblyItem is updated to use calculationBase
      //Overwrite calculationType with calculationBase retrived the assembly item
      lengthCountAssemblyComponent.calculationType = (component as any).calculationBase;
      lengthCountAssemblyComponent.catalog = Catalog.TopazComponent;
      lengthCountAssemblyComponent.isQuotedItem = component.isQuotedItem;
      return lengthCountAssemblyComponent;
    });
  }

  mapContentItemDetailsToAssemblyComponents(
    contentListItems: ContentListItem[],
    components: LengthCountAssemblyComponent[]
  ) {
    return components.map((component) => {
      // NOTE: This comment and the line that follows will be obsolete soon
      // As all assemblies in Assembly library are count, this needs to be count, regardless of it the component measure type is length
      let lengthCountAssemblyComponent = this.convertContentListItemToAssemblyComponent(
        contentListItems.find((x) => x.id === component.sourceId),
        component
      );
      //HON-27770 - Temporary fix until assemblyItem is updated to use calculationBase
      //Overwrite calculationType with calculationBase retrived the assembly item
      lengthCountAssemblyComponent.calculationType = (component as any).calculationBase;
      lengthCountAssemblyComponent.isQuotedItem = component.isQuotedItem;

      return lengthCountAssemblyComponent;
    });
  }

  convertContentListItemToAssemblyComponent(
    contentListItem: ContentListItem,
    item: LengthCountAssemblyComponent
  ): LengthCountAssemblyComponent {
    return {
      source: item.source,
      sourceId: item.sourceId,
      componentId: item.sourceId,
      calculationType: item.calculationType,
      frequency: item.frequency,
      quantity: item.quantity,
      productName: contentListItem.description,
      productClass: contentListItem.itemProps.itemType,
      componentName: contentListItem.itemProps.size,
      catalogNumber: contentListItem.itemProps.catalogNumber,
      manufacturerName: contentListItem.itemProps.manufacturer,
      material: contentListItem.itemProps.material,
      measureType: contentListItem.itemProps.measureType,
      pricing: <any>{
        list: Number(contentListItem.itemProps.unitPrice),
        uomQuantity: contentListItem.itemProps.priceQuantity,
      },
      labor: <any>{
        value: contentListItem.itemProps.laborHours,
        uomQuantity: contentListItem.itemProps.laborQuantity,
        laborValues: {
          laborHours: contentListItem.itemProps.laborHours,
          labor2Hours: contentListItem.itemProps.labor2Hours,
          labor3Hours: contentListItem.itemProps.labor3Hours,
          necaNormal: contentListItem.itemProps.necaNormal,
          necaDifficult: contentListItem.itemProps.necaDifficult,
          necaVeryDifficult: contentListItem.itemProps.necaVeryDifficult,
        },
      },
      catalog: Catalog.ItemLibrary,
      upc: contentListItem.itemProps?.upc,
      tsi: contentListItem.itemProps?.tsi,
    } as LengthCountAssemblyComponent;
  }

  getAssemblyDetail(assemblyId: string): Observable<AssemblyLibraryDetailResponse> {
    return this.httpClient.get<any>(`${this.assemblyBaseURI}/assemblies/${assemblyId}`);
  }

  getAssemblySeededDetail(assemblyId: string): Observable<AssemblyLibraryDetailResponse> {
    return this.httpClient.get<any>(`${this.assemblyBaseURI}/seededassemblies/${assemblyId}`);
  }

  getAssemblyItems(
    assemblyId: string,
    pageNumber: number,
    pageSize: number = 100
  ): Observable<LengthCountAssemblyDetail> {
    let queryParams = new URLSearchParams();
    queryParams.append('AssemblyId', assemblyId);
    queryParams.append('PageNumber', pageNumber.toString());
    queryParams.append('PageSize', pageSize.toString());
    return this.httpClient.get<any>(`${this.assemblyBaseURI}/items?${queryParams.toString()}`);
  }

  getAssemblyItemsSeeded(
    assemblyId: string,
    pageNumber: number,
    pageSize: number = 100
  ): Observable<LengthCountAssemblyDetail> {
    let queryParams = new URLSearchParams();
    queryParams.append('AssemblyId', assemblyId);
    queryParams.append('PageNumber', pageNumber.toString());
    queryParams.append('PageSize', pageSize.toString());
    return this.httpClient.get<any>(`${this.assemblyBaseURI}/seededassemblies/items?${queryParams.toString()}`);
  }
}
