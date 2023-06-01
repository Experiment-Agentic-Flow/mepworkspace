import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { LengthCountAssemblyComponent, LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { AssemblyLibrarySearchResponse } from '../models/assembly-library-search-response';
import { AssemblyLibraryFolderResponse } from '../models/assembly-library-folder-response';
@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchService {
  constructor(
    private config: AssemblyLibraryDataAccessConfig,
    private httpClient: HttpClient,
    private discoverySearchService: DiscoverySearchService
  ) {}

  getAssembliesByKeywordSearch(rootFolderPath: string, resultSetsize: number, searchString: string): Observable<AssemblyLibrarySearchResponse> {
    return this.getRootFolders(rootFolderPath).pipe(switchMap(reponse => {
      const params = new HttpParams()
      .set('searchString', searchString)
      .set('size', resultSetsize)
      .set('verbose', false)
      .set('rootFolderId', reponse[0].id);

      return this.httpClient
      .get<any>(`${this.config.assetServiceURI}/files/search`, {
        params,
      })
      .pipe(
        map((response) => {
          const searchResponse: AssemblyLibrarySearchResponse = {
            totalItems: response.count,
            items: response.files.map((fileItem) => this.mapFileToAssembly(fileItem)),
          };

          return searchResponse;
        })
      );
    })) 
  }

  getRootFolders(rootFolderPath: string): Observable<AssemblyLibraryFolderResponse[]> {
    let params = new HttpParams();
    params = params.append('SubFolders', rootFolderPath);

    return this.httpClient.get<AssemblyLibraryFolderResponse[]>(`${this.config.assetServiceURI}/folders/root-folders`, {
      params,
    });
  }

  getFoldersByParentId(parentId: string): Observable<AssemblyLibraryFolderResponse[]> {
    return this.httpClient.get<AssemblyLibraryFolderResponse[]>(`${this.config.assetServiceURI}/folders/${parentId}`);
  }

  getAssemblies(folderId: string, pageNumber: number, pageSize: number): Observable<AssemblyLibrarySearchResponse> {
    return this.httpClient.get(`${this.config.assetServiceURI}/files/folder/${folderId}`).pipe(
      map((files: any[]) => {
        const index = (pageNumber - 1) * pageSize;
        const searchResponse: AssemblyLibrarySearchResponse = {
          totalItems: files.length,
          items: files.splice(index, pageSize).map((fileItem) => this.mapFileToAssembly(fileItem)),
        };

        return searchResponse;
      })
    );
  }

  private mapFileToAssembly(file): LengthCountAssemblyDetail {
    let mappedData = <LengthCountAssemblyDetail>{};

    mappedData.assemblyId = file.id;
    mappedData.name = file.assetName;
    mappedData.assemblyType = file.assetType;
    mappedData.path = this.pruneAssemblyFolderPath(file.path);
    mappedData.downloadUrl = file.downloadUrl;
    mappedData.components = [];

    return mappedData;
  }

  pruneAssemblyFolderPath(path: string): string {
    const assembliesIndex = path.indexOf('assemblies/');
    let prunedPath = path;

    // Everything 'assemblies/' and before is information not useful to user and could confuse
    if (assembliesIndex > -1) {
      prunedPath = path.substring(assembliesIndex + 11);
    }

    // Final element in path is Guid that means nothing to most users
    const nameIndex = prunedPath.lastIndexOf('/');
    if (nameIndex > -1) {
      prunedPath = prunedPath.substring(0, nameIndex);
    }

    return prunedPath;
  }

  getAssemblyDetails(assemblyId): Observable<any> {
    return this.getAssembly(assemblyId).pipe(
      switchMap((assembly) => {
        const componentList = assembly.components.map((component) => component.componentId);
        return this.discoverySearchService.getMultipleItemsDetails(componentList).pipe(
          map((items) => {
            const assemblyComponents = assembly.components.map((component) =>
              this.mapItemDetailsToAssemblyComponent(
                items.find((x) => x.componentId === component.componentId),
                component
              )
            );

            assembly.components = assemblyComponents;
            return assembly;
          })
        );
      })
    );
  }

  mapItemDetailsToAssemblyComponent(itemDetails: DiscoveryItemResponse, assemblyComponentSummary) {
    if (!itemDetails) {
      throw new Error('item details not found');
    }
    const priceLaborDetail = discoveryItemMapper.determinePriceLaborDetail(itemDetails);

    let mappedData = <LengthCountAssemblyComponent>{};

    mappedData.componentId = itemDetails.componentId;
    mappedData.componentName = discoveryItemMapper.componentSize(itemDetails);
    //As all assemblies in Assembly library are count, this needs to be count, regardless of it the component measure type is length
    //This is to stop being unable to commit takeoff
    mappedData.calculationType = 'Count';
    mappedData.quantity = assemblyComponentSummary.quantity;
    mappedData.frequency = assemblyComponentSummary.frequency;
    mappedData.catalogNumber = itemDetails.references.catalogNumber;
    mappedData.productName = itemDetails.product.name;
    mappedData.componentGroup = itemDetails.componentGroup;
    mappedData.productClass = itemDetails.product.class;
    mappedData.productType = itemDetails.product.type;
    mappedData.productLine = itemDetails.product.line;
    mappedData.material = itemDetails.attributes.material;
    mappedData.manufacturerName = itemDetails.product.manufacturerName;

    mappedData.pricing = <any>{
      provider: 'traser',
      list: Number(priceLaborDetail.unitPrice),
      uom: priceLaborDetail.priceUnit,
      uomQuantity: Number(priceLaborDetail.priceQuantity),
      currency: priceLaborDetail.currency,
    };

    mappedData.labor = <any>{
      provider: 'accubid',
      value: Number(priceLaborDetail.laborHours),
      uom: priceLaborDetail.laborUnit,
      uomQuantity: Number(priceLaborDetail.laborQuantity),
    };

    return mappedData;
  }

  getAssembly(assemblyId): Observable<any> {
    return this.httpClient.get<any>(`${this.config.assemblyServiceURI}/assembly/${assemblyId}`);
  }
}
