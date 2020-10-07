import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ContentSearchProvider, SearchParams } from '@hcworkspace/shared/content-search/data-access';
import { SharedContentProvidersBuildingDataFeatureModule } from '../shared-content-providers-building-data-feature.module';

@Injectable({ providedIn: SharedContentProvidersBuildingDataFeatureModule })
export class BuildingDataSearchProvider implements ContentSearchProvider {
  paginationMode: 'client' | 'server' = 'client';

  filterCategoriesSupported = false;

  runSearchQuery(searchParams: SearchParams): Observable<any[]> {
    return of([]);
  }
}
