import { Injectable } from '@angular/core';
import { EMPTY, Observable, of} from 'rxjs';
import { ContentSearchAdapter, SearchParams, SearchResults } from '@hcworkspace/shared/content-search/data-access';
import { HcuiContentProvidersAssembliesDataAccessModule } from '../hcui-content-providers-assemblies-data-access.module';

@Injectable({ providedIn: HcuiContentProvidersAssembliesDataAccessModule })
export class AssembliesSearchAdapter implements ContentSearchAdapter {

  constructor() {  }
  
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    return of({ data:  [] });
  }
}
