import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { mockAssemblyContent } from '../mock-assembly-content.data';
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

  getAssemblyDetails(itemId: string): Observable<AssemblyDetails> {
    const assemblyDetails = mockAssemblyContent.find((assembly) => assembly.id === itemId);
    return of(assemblyDetails);
  }
}
