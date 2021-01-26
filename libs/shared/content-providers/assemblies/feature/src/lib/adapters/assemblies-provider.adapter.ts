import { Injectable } from '@angular/core';
import { EMPTY, Observable} from 'rxjs';
import { ContentSearchAdapter, SearchParams, SearchResults } from '@hcworkspace/shared/content-search/data-access';
import { SharedContentProvidersAssembliesFeatureModule } from '../shared-content-providers-assemblies-feature.module';

@Injectable({ providedIn: SharedContentProvidersAssembliesFeatureModule })
export class AssembliesProvider implements ContentSearchAdapter {

  constructor() {  }
  
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    return EMPTY;
  }
}
