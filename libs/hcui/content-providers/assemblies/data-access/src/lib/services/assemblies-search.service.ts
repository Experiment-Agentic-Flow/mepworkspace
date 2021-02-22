import { Injectable } from '@angular/core';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import { Observable, of } from 'rxjs';
import { mockAssemblyContent } from '../mock-assembly-content.data';
import { mockComponentDetails } from '../mock-assembly-items';
import { AssembliesFilter } from '../models/assemblies-filter.model';
import { AssembliesSearchResultViewModel } from '../models/assemblies-search-results-view.model';
import { AssemblyDetails } from '../models/assembly-details.model';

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
    let assemblyDetails = <AssemblyDetails>{
      items: [],
    };

    const selectedAssembly = mockAssemblyContent.find((assembly) => assembly.id === assemblyId);

    //get through each component of the selectedAssembly in order to fetch each component details
    selectedAssembly.components.forEach((component) => {
      const item = <any>{
        id: component.componentId,
        quantity: component.quantity,
        itemDescription: mockComponentDetails.find((item) => item.id === component.componentId)?.itemDescription,
        total: 0
      };
      assemblyDetails.items.push(item);
    });

    assemblyDetails.assemblyName = selectedAssembly.assemblyName;

    return of(assemblyDetails);
  }
}
