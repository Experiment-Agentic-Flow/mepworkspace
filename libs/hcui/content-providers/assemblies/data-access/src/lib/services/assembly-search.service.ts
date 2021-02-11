import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { mockAssemblyContent } from '../mock-assembly-content.data';
import { AssemblyDataFilter } from '../models/assembly-data-filter.model';
import { AssemblySearchResultViewModel } from '../models/assembly-search-results-view.model';

@Injectable({ providedIn: 'root' })
export class AssemblySearchService {
  constructor() {}

  search(searchFilter: AssemblyDataFilter): Observable<AssemblySearchResultViewModel[]> {
    const assemblies = mockAssemblyContent.filter((assembly) =>
      assembly.assemblyName.toLocaleLowerCase().includes(searchFilter.searchWords.toLocaleLowerCase())
    );
    return of(assemblies);
  }
}
