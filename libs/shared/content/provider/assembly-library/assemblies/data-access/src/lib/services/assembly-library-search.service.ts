import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AssemblyLibraryDataAccessConfig } from '../config/assembly-library-data-access.config';
import { SearchResponse, LengthCountAssemblyDetail, LengthCountAssemblyComponent } from '@hcworkspace/shared/content/provider/model';
import { take, concatMap, map, switchMap } from 'rxjs/operators';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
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
    pageNumber: number,
    pageSize: number,
    searchWord: string
  ): Observable<SearchResponse<LengthCountAssemblyDetail>> {

    return of({
      pageNumber: 1,
      pageSize: 4,
      sort: [],
      itemCount: 4,
      totalPages: 1,
      totalItems: 4,
      items: [
        {
          assemblyId: "01020002-0200-0500-0001-000404070602",        
          name: "3\" EMT Strut Clamp to Strut on Concrete",
          assemblyType: "Single Supports & Drop Hangers",
          components: []
        },
        {
          assemblyId: "01020002-0200-0500-0001-000404070607",
          name: "1\" RMC Strut Clamp to Strut on Concrete",
          assemblyType: "Single Supports & Drop Hangers",
          components: []
        },
        {
          assemblyId:"01020002-0200-0500-0001-000404070604",
          name: "4\" EMT Strut Clamp to Strut on Concrete",
          assemblyType: "Single Supports & Drop Hangers",
          components: []
        },
        {
          assemblyId: "01020002-0200-0500-0001-000404070507",
          name: "1\" EMT Strut Clamp to Strut on Concrete",
          assemblyType: "Single Supports & Drop Hangers",
          components: []
        }
      ]
    });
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
    return of({
      assemblyId: "01020002-0200-0500-0001-000404070507",
      assemblyType: "C",
      group: "Single Supports & Drop Hangers",
      subGroup: "Strut Clamp - Strut / Anchor (Count)",
      name: "1\" EMT Strut Clamp to Strut on Concrete",
      continent: "NA",
      countryCodes: [
          "US"
      ],
      tradeDisciplines: [
          "Electrical"
      ],
      components: [
        {
          componentId: "503a3d7a-ca50-4218-b2fb-6962ff7154ec",
          quantity: 1,
          frequency: 1,
        },
        {
          componentId: "c562041d-7894-4996-bba7-8d31b3f23459",
          quantity: 0.2,
          frequency: 1,
        },
        {
          componentId: "ec3b6a65-903c-4461-9c46-a9989d802429",
          quantity: 1,
          frequency: 1,
        }
      ]
    })
  }
}
