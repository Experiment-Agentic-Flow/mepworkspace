import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { mockAssemblyContent } from '../mock-assembly-content.data';
import { mockComponentDetails } from '../mock-assembly-items';
import { AssembliesFilter } from '../models/assemblies-filter.model';
import { AssembliesSearchResultViewModel } from '../models/assemblies-search-results-view.model';
import { AssemblyDetails } from '../models/assembly-details.model';
import * as response from './mock-assembly-response.json';

@Injectable({ providedIn: 'root' })
export class AssembliesSearchService {
  constructor() {}

  search(searchFilter: AssembliesFilter): Observable<AssembliesSearchResultViewModel[]> {
    const assemblies = mockAssemblyContent.filter((assembly) =>
      assembly.assemblyName.toLocaleLowerCase().includes(searchFilter.searchWords.toLocaleLowerCase())
    );
    return of(assemblies);
  }

  getAssemblyDetails(assemblyId: string): Observable<AssemblyDetails> {
    var components = (<any>response).default.Items;
    const selectedAssembly = components.find((a) => a.AssemblyId === assemblyId);

    let assemblyDetails;
    if (selectedAssembly) {
      assemblyDetails = <AssemblyDetails>{
        id: selectedAssembly.AssemblyId,
        assemblyName: selectedAssembly.Name,
        components: selectedAssembly.Components.map((c) => {
          return {
            itemId: c.ComponentId,
            itemDescription: c.ProductName,
            itemType: c.ProductType,
            manufacturerName: c.ManufacturerName,
            sizeString: c.ComponentName,
            catalogNumber: c.CatalogNumber,
            quantity: c.Quantity,
            materialName: c.Material,
            measureType: c.MeasureType,
            unitPrice: c.Traser?.Column3Price || 0,
            priceLaborUnit: c.Traser?.Uom.trim(),
            priceLaborUnitMeasure: undefined,
            laborHours: c.Accubid?.Labor || 0,
          };
        }),
      };
    } else {
      const selectedAssembly = mockAssemblyContent.find((assembly) => assembly.id === assemblyId);
      assemblyDetails.id = selectedAssembly.id;
      assemblyDetails.assemblyName = selectedAssembly.assemblyName;

      //get through each component of the selectedAssembly in order to fetch each component details
      selectedAssembly.components?.forEach((component) => {
        const item = <any>{
          id: component.componentId,
          itemDescription: mockComponentDetails.find((item) => item.id === component.componentId)?.itemDescription,
          total: 0,
          quantity: component.quantity,
        };
        assemblyDetails.items.push(item);
      });
    }

    return of(assemblyDetails);
  }
}
