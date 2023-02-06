import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { LengthCountAssemblyDetail, LengthCountAssemblyComponent } from '@hcworkspace/shared/content/provider/model';
import { map, switchMap, take } from 'rxjs/operators';
import { AssemblyLibrarySearchResponse } from '../models/AssemblyLibrarySearchResponse';
import { DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { DiscoveryItemViewModel } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { StateService } from '../application-services/state.service';
@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchService {
  private folderId: string;
  constructor(
    private config: AssemblyLibraryDataAccessConfig,
    private httpClient: HttpClient,
    private discoverySearchService: DiscoverySearchService,
    private state: StateService
  ) {}

  getAssembliesByKeywordSearch(resultSetsize: number, searchString: string): Observable<AssemblyLibrarySearchResponse> {
    this.state.rootFolderId$.pipe(take(1)).subscribe((item) => {
      this.folderId = item;
    });

    let params = new HttpParams()
      .set('searchString', searchString)
      .set('size', resultSetsize)
      .set('verbose', false)
      .set('rootFolderId', this.folderId);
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
                items.find((x) => x.id === component.componentId),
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

  mapItemDetailsToAssemblyComponent(itemDetails: DiscoveryItemViewModel, assemblyComponentSummary) {
    if (!itemDetails) {
      throw new Error('item details not found');
    }

    let mappedData = <LengthCountAssemblyComponent>{};

    mappedData.componentId = itemDetails.id;
    mappedData.componentName = itemDetails.size;
    //As all assemblies in Assembly library are count, this needs to be count, regardless of it the component measure type is length
    //This is to stop being unable to commit takeoff
    mappedData.calculationType = 'Count';
    mappedData.quantity = assemblyComponentSummary.quantity;
    mappedData.frequency = assemblyComponentSummary.frequency;
    mappedData.catalogNumber = itemDetails.usCatalogueNumber;
    mappedData.productName = itemDetails.longDescription;
    mappedData.componentGroup = itemDetails.componentGroup;
    mappedData.productClass = itemDetails.itemType;
    mappedData.productType = itemDetails.productType;
    mappedData.productLine = itemDetails.productLine;
    mappedData.material = itemDetails.materialName;
    mappedData.manufacturerName = itemDetails.manufacturerName;

    mappedData.pricing = <any>{
      provider: 'traser',
      list: Number(itemDetails.netPrice),
      uom: itemDetails.pricePerUnit,
      uomQuantity: Number(itemDetails.priceQuantity),
      currency: itemDetails.currency,
    };

    mappedData.labor = <any>{
      provider: 'accubid',
      value: Number(itemDetails.trimbleLabor),
      uom: itemDetails.laborUnit,
      uomQuantity: Number(itemDetails.laborQuantity),
    };

    return mappedData;
  }

  getAssembly(assemblyId): Observable<any> {
    return this.httpClient.get<any>(`${this.config.assemblyServiceURI}/assembly/${assemblyId}`);
  }
}
