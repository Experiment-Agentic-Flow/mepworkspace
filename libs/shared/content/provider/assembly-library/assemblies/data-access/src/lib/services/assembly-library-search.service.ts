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
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';

import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';

import { AssembliesApi } from '../../../../api/src';
import { AssemblyLibraryDetailResponse } from '../models/assembly-library-detail-response';

@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchService {
  private featureDevAssemblyItemsEnhancements: boolean = false;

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

    if (this.featureDevAssemblyItemsEnhancements) {
      const itemsListTopaz = assembly.items.filter(item => item.source === "topaz").map((item) => item.sourceId);
      const itemsListContentList = assembly.items.filter(item => item.source === "contentlistmanager").map((item) => item.sourceId);

      let topazObs = this.discoverySearchService.getMultipleItemsDetails(itemsListTopaz).pipe(
        map((items) => {
          let mappedItems = this.mapTopazItemDetailsToAssemblyComponents(items, assembly.items);
          return mappedItems;
        }));

      let contentListObs = this.getContentListItemsDetails(itemsListContentList).pipe(
        map((items) => {
          let mappedItems = this.mapContentListItemDetailsToAssemblyComponents(items, assembly.items);
          return mappedItems;
        }));
      forkJoin([topazObs, contentListObs]).pipe(map(([topazItems, contentListItems]) => {
        assembly.items = [...topazItems, ...contentListItems];
        return assembly;
      }));

    } else {


      console.log("nonFF");
      console.log(assembly.items);
      const itemsList = assembly.items.map((item) => item.sourceId);
      return this.discoverySearchService.getMultipleItemsDetails(itemsList).pipe(
        map((items) => {
          assembly.items = this.mapTopazItemDetailsToAssemblyComponents(items, assembly.items);
          return assembly;
        })
      );
    }
  }


  getContentListItemsDetails(itemIds: string[]): Observable<ContentListItem[]> {
    let requests: Observable<any>[] = [];
    if (itemIds == null || itemIds.length == 0) return of([]);
    itemIds.forEach(itemId => {
      requests.push(this.contentListManagerService.getItem(itemId))
    });

    return forkJoin(requests);

  }
  mapTopazItemDetailsToAssemblyComponents(
    disoveryItems: DiscoveryItemResponse[],
    components: LengthCountAssemblyComponent[]
  ) {
    return components.map((component) => {


      return discoveryItemMapper.mapFromDiscoveryItemResponse(
        disoveryItems.find((x) => x.componentId === component.sourceId),
        component
      );
    });
  }

  mapContentListItemDetailsToAssemblyComponents(
    contentListItem: ContentListItem[],
    components: LengthCountAssemblyComponent[]
  ) {
    return components.map((component) => {
      if (!contentListItem) {
        throw new Error('item details not found');
      }
      // const priceLaborDetail = discoveryItemMapper.determinePriceLaborDetail(contentListItem);

      // let mappedData = <LengthCountAssemblyComponent>{};

      // mappedData.componentId = contentListItem.componentId;
      // mappedData.componentName = discoveryItemMapper.componentSize(contentListItem);
      // mappedData.calculationType = assemblyComponent.calculationType;
      // mappedData.quantity = assemblyComponent.quantity;
      // mappedData.frequency = assemblyComponent.frequency;
      // mappedData.catalogNumber = discoveryItem.references.catalogNumber;
      // mappedData.productName = discoveryItem.product.name;
      // mappedData.componentGroup = discoveryItem.componentGroup;
      // mappedData.productClass = discoveryItem.product.class;
      // mappedData.productType = discoveryItem.product.type;
      // mappedData.productLine = discoveryItem.product.line;
      // mappedData.material = discoveryItem.attributes.material;
      // mappedData.manufacturerName = discoveryItem.product.manufacturerName;

      // mappedData.pricing = <any>{
      //   provider: 'traser',
      //   list: Number(priceLaborDetail.unitPrice),
      //   uomQuantity: Number(priceLaborDetail.priceQuantity),
      //   currency: priceLaborDetail.currency,
      // };

      // mappedData.labor = <any>{
      //   provider: 'accubid',
      //   value: Number(priceLaborDetail.laborHours),
      //   uomQuantity: Number(priceLaborDetail.laborQuantity),
      //   laborValues: priceLaborDetail.laborValues,
      // };

      return undefined;
    });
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
