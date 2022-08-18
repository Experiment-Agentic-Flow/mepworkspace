import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { SearchResponse, LengthCountAssemblyDetail, LengthCountAssemblyComponent } from '@hcworkspace/shared/content/provider/model';
import { take, concatMap, map, switchMap } from 'rxjs/operators';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { AssemblyLibrarySearchResponse } from '../models/AssemblyLibrarySearchResponse';
import { DiscoveryItemViewModel, DiscoverySearchService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchService {
  constructor(
    private config: AssemblyLibraryDataAccessConfig,
    private httpClient: HttpClient,
    private discoverySearchService: DiscoverySearchService
  ) {}

  getAssembliesByKeywordSearch(
    resultSetsize: number,
    startFrom: number,
    searchString: string
  ): Observable<AssemblyLibrarySearchResponse> {

    return this.httpClient.get<any>(`${this.config.assetServiceURI}/file/search?searchString=${searchString}&size=${resultSetsize}&from=${startFrom}`).pipe(
      map((response) => {
      const searchResponse: AssemblyLibrarySearchResponse = {
        totalItems: response.count,
        items: response.files.map(fileItem => this.mapFileToAssembly(fileItem))
      }

      return searchResponse;
    }))
  }

  private mapFileToAssembly(file): LengthCountAssemblyDetail{
    let mappedData = <LengthCountAssemblyDetail>{};
  
    mappedData.assemblyId = file.id;
    mappedData.name = file.assemblyDescription;
    mappedData.assemblyType = file.assetType;
    mappedData.path = file.path;
    mappedData.components = [];

    return mappedData;
  }

  getAssemblyDetails(assemblyId): Observable<any> {
   return this.getAssembly(assemblyId).pipe(
    switchMap((assembly) => {
      const componentList = assembly.components.map(component => component.componentId)
      return this.discoverySearchService.getMultipleItemsDetails(componentList).pipe(
      map(items => {
        const assemblyComponents =  assembly.components.map(component => this.mapItemDetailsToAssemblyComponent(items.find(x => x.id === component.componentId), component));

        assembly.components = assemblyComponents;
        return assembly;
      })
     );
    }));
  }

  mapItemDetailsToAssemblyComponent(itemDetails: DiscoveryItemViewModel, assemblyComponentSummary){
    if (!itemDetails){
      throw new Error("item details not found"); 
    }
  
    let mappedData = <LengthCountAssemblyComponent>{};
  
    mappedData.componentId = itemDetails.id;
    mappedData.componentName = itemDetails.size;
    //As all assemblies in Assembly library are count, this needs to be count, regardless of it the component measure type is length
    //This is to stop being unable to commit takeoff
    mappedData.calculationType = "Count";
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
      provider: "traser",
      list: Number(itemDetails.netPrice),
      uom: itemDetails.pricePerUnit,
      uomQuantity: Number(itemDetails.priceQuantity),
      currency: itemDetails.currency
    }
    
    mappedData.labor = <any>{
      provider: "accubid",
      value: Number(itemDetails.trimbleLabor),
      uom: itemDetails.laborUnit,
      uomQuantity: Number(itemDetails.laborQuantity)
    }

    return mappedData;
  }

  getAssembly(assemblyId): Observable<any>{
    return this.httpClient.get<any>(`${this.config.assemblyServiceURI}/assembly/${assemblyId}`);
  }
}
