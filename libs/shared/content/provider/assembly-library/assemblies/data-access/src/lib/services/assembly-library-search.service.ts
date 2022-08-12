import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { SearchResponse, LengthCountAssemblyDetail, LengthCountAssemblyComponent } from '@hcworkspace/shared/content/provider/model';
import { take, concatMap, map, switchMap } from 'rxjs/operators';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { AssemblyLibrarySearchResponse } from '../models/AssemblyLibrarySearchResponse';
@Injectable({
  providedIn: 'root',
})
export class AssemblyLibrarySearchService {
  constructor(
    private config: AssemblyLibraryDataAccessConfig,
    private httpClient: HttpClient,
    private topazSearchService: TopazSearchService
  ) {}

  getAssembliesByKeywordSearch(
    resultSetsize: number,
    startFrom: number,
    searchString: string
  ): Observable<AssemblyLibrarySearchResponse> {

    return this.httpClient.get<any>(`${this.config.assetServiceURI}/file/files/search?searchString=${searchString}&size=${resultSetsize}&from=${startFrom}`).pipe(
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
      return this.topazSearchService.getMulitpleItemsDetails(componentList).pipe(
      map(items => {
        const assemblyComponents =  assembly.components.map(component => this.mapItemDetailsToAssemblyComponent(items.find(x => x.componentId === component.componentId), component));

        assembly.components = assemblyComponents;
        return assembly;
      })
     );
    }));
  }

  mapItemDetailsToAssemblyComponent(itemDetails, assemblyComponentSummary){
    if (!itemDetails){
      throw new Error("item details not found"); 
    }
  
    let mappedData = <LengthCountAssemblyComponent>{};
  
    mappedData.componentId = itemDetails.componentId;
    mappedData.componentName = itemDetails.componentName;
    mappedData.calculationType = itemDetails.measureType;
    mappedData.quantity = assemblyComponentSummary.quantity;
    mappedData.frequency = assemblyComponentSummary.frequency;
    mappedData.catalogNumber = itemDetails.catalogNumber;
    mappedData.productName = itemDetails.productName;
    mappedData.componentGroup = itemDetails.componentGroup;
    mappedData.productClass = itemDetails.productClass;
    mappedData.productType = itemDetails.productType;
    mappedData.productLine = itemDetails.productLine;
    mappedData.material = itemDetails.material;
    mappedData.manufacturerName = itemDetails.manufacturerName;

    if ('traser' in itemDetails) {
      mappedData.pricing = <any>{
        provider: "traser",
        list: Number(itemDetails.traser.listPrice),
        currency: itemDetails.traser.currency,
        uom: itemDetails.traser.uom?.trim(),
        uomQuantity: Number(itemDetails.traser.uomQuantity),
      }
    }
    
    if ('accubid' in itemDetails) {
      mappedData.labor = <any>{
        provider: "accubid",
        value: Number(itemDetails.accubid.accubidLabor),
        uom: itemDetails.accubid.uom?.trim(),
        uomQuantity: Number(itemDetails.accubid.uomQuantity)
      }
    }
    return mappedData;
  }

  getAssembly(assemblyId): Observable<any>{

    return this.httpClient.get<any>(`${this.config.assemblyServiceURI}/assembly/${assemblyId}`);
       
  }
}
