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
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssemblyItemSourceType } from '../models/assembly-item-source-type';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchService {
  private featureAssemblyItemsEnhancements: boolean = false;

  constructor(
    @Inject(LIST_MANAGER_BASE_URI) private listManagementBaseURI,
    private config: AssemblyLibraryDataAccessConfig,
    private httpClient: HttpClient,
    private discoverySearchService: DiscoverySearchService,
    private contentListManagerService: ContentListManagementService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.featureFlagsApi.featureAssemblyItemsEnhancements$.subscribe((value) => {
      this.featureAssemblyItemsEnhancements = value;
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
          totalItems: response ? response.totalItems : 0,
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
    if (this.featureAssemblyItemsEnhancements) {
      // topaz items list
      const topazItems = assembly.items.filter(item => item.source.toLowerCase() === AssemblyItemSourceType.Topaz);
      const topazItemIds = topazItems.map((item) => item.sourceId);

      // items from content list manager 
      const contentListItems = assembly.items.filter(item => item.source.toLowerCase() === AssemblyItemSourceType.ContentListManager);
      const contentListItemIds = contentListItems && contentListItems.length > 0 ? contentListItems.map((item) => item.sourceId) : [];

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
            if (!itemsResponse || itemsResponse.missingCount === itemsResponse.requestedCount || itemsResponse.items.length === 0) {
              return [];
            }
            return this.mapContentItemDetailsToAssemblyComponents(itemsResponse.items, contentListItems);
          }));
      }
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

      let lengthCountAssemblyComponent = discoveryItemMapper.mapFromDiscoveryItemResponse(
        disoveryItems.find((x) => x.componentId === component.sourceId),
        component,
        this.featureAssemblyItemsEnhancements
      );
      
      //TODO HON-27391 - Removed after enabling CT_AssemblyItemsEnhancements 
      //Temporary fix until assemblyItem is updated to use calculationBase
      //Overwrite calculationType with calculationBase retrived the assembly item
      if (this.featureAssemblyItemsEnhancements) {
        lengthCountAssemblyComponent.calculationType = (component as any).calculationBase;
        lengthCountAssemblyComponent.catalog = Catalog.TopazComponent;
      }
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

      //TODO HON-27391 - Removed after enabling CT_AssemblyItemsEnhancements 
      //Temporary fix until assemblyItem is updated to use calculationBase
      //Overwrite calculationType with calculationBase retrived the assembly item
      lengthCountAssemblyComponent.calculationType = (component as any).calculationBase;

      return lengthCountAssemblyComponent;
    });
  }

  convertContentListItemToAssemblyComponent(contentListItem: ContentListItem, item: LengthCountAssemblyComponent): LengthCountAssemblyComponent {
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
      pricing:
        <any>{
          list: Number(contentListItem.itemProps.unitPrice),
          uomQuantity: contentListItem.itemProps.priceQuantity,
        },
      labor:
        <any>{
          value: contentListItem.itemProps.laborHours,
          uomQuantity: contentListItem.itemProps.laborQuantity,
          laborValues: contentListItem.itemProps.laborValues,
        },
        catalog: Catalog.ItemLibrary,
    } as LengthCountAssemblyComponent;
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