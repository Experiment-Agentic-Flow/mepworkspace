import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ContentSearchProvider, SearchParams, SearchResults } from '@hcworkspace/shared/content-search/data-access';
import { SharedContentProvidersBuildingDataFeatureModule } from '../shared-content-providers-building-data-feature.module';
import { BuildingDataSearchService, FittingDataFilter } from '@hcworkspace/shared/content-providers/building-data/data-access'
import { map } from 'rxjs/operators';

@Injectable({ providedIn: SharedContentProvidersBuildingDataFeatureModule })
export class BuildingDataSearchProvider implements ContentSearchProvider {
  constructor(private buildingDataSearchService: BuildingDataSearchService) {

  }
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;
  providerType = "BuildingDataSearchProvider";

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    const fittingDataFilter: FittingDataFilter = {
      searchWords: searchParams.searchTerm,
      recordCount: 1000,
      startRecordIndex: 0,
      productDisciplineID: 2,
      unitsOriginID: 1
    }
    return this.buildingDataSearchService.search(fittingDataFilter).pipe(
      map(items => {
        const mapped: SearchResults = {
          data: items.map(item => ({ id: item.fittingEntryID, ...item}))
        };
        return mapped;
      })
    );
  }
}
