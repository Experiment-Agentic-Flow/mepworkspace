import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { mockAssemblyContent } from '../mock-assembly-content.data';
import { AssembliesFilter } from '../models/assemblies-filter.model';
import { AssembliesSearchResultViewModel } from '../models/assemblies-search-results-view.model';
import { AssemblyDetails } from '../models/assembly-details.model';
import * as response from '../mock-assembly-response.json';
import * as _ from 'lodash';

@Injectable({ providedIn: 'root' })
export class AssembliesSearchService {
  constructor() { }

  search(searchFilter: AssembliesFilter): Observable<AssembliesSearchResultViewModel[]> {
    const assemblies = mockAssemblyContent.filter((assembly) =>
      assembly.assemblyName.toLocaleLowerCase().includes(searchFilter.searchWords.toLocaleLowerCase())
    );
    return of(assemblies);
  }

  getAssemblyDetails(assemblyId: string): Observable<AssemblyDetails> {
    const assemblies = (<any>response).default.items;
    const selectedAssembly = _.cloneDeep(assemblies.find((a) => a.assemblyId === assemblyId));

    const assemblyDetails = <AssemblyDetails>{
      id: selectedAssembly.assemblyId,
      assemblyName: selectedAssembly.name,
      components: selectedAssembly.components
    };

    return of(assemblyDetails);
  }
}
