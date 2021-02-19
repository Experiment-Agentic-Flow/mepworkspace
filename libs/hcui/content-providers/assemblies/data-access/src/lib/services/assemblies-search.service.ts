import { AssemblySectionData } from './../../../../../../../data-models/estimate-models/src/lib/models/estimate-takeoff/assembly-section-data';
import { Injectable } from '@angular/core';
import { AssemblyItemDetails } from '@hcworkspace/data-models/estimate-models';
import { Observable, of } from 'rxjs';
import { mockAssemblyContent } from '../mock-assembly-content.data';
import { mockComponentDetails } from '../mock-assembly-items';
import { AssembliesFilter } from '../models/assemblies-filter.model';
import { AssembliesSearchResultViewModel } from '../models/assemblies-search-results-view.model';

@Injectable({ providedIn: 'root' })
export class AssembliesSearchService {
  constructor() {}

  search(searchFilter: AssembliesFilter): Observable<AssembliesSearchResultViewModel[]> {
    const assemblies = mockAssemblyContent.filter((assembly) =>
      assembly.assemblyName.toLocaleLowerCase().includes(searchFilter.searchWords.toLocaleLowerCase())
    );
    return of(assemblies);
  }

  getAssemblyDetails(assemblyId: string): Observable<AssemblySectionData> {
    debugger;
    const assemblySectionData = <AssemblySectionData>{
      items: []
    };
    assemblySectionData.assemblyId = assemblyId;

    const selectedAssembly = mockAssemblyContent.find((item) => item.id === assemblyId);
    selectedAssembly.components.forEach((component) => {
      const componentData = mockComponentDetails.find((item) => item.id === component.componentId);
      const assemblyComponent = selectedAssembly.components.find(c => c.componentId === component.componentId);
      const itemDetails = <AssemblyItemDetails>{
        quantity: assemblyComponent.quantity,
        total: 1,
        itemDescription: componentData.itemDescription,
      };

      assemblySectionData.items.push(itemDetails);
    });

    return of(assemblySectionData);
  }
}
