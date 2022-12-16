import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ContentSearchAdapter, SearchParams, SearchResults } from '@hcworkspace/shared/content-search/data-access';
import { map } from 'rxjs/operators';
import { SharedContentProvidersBuildingDataDataAccessModule } from '../shared-content-providers-building-data-data-access.module';
import { BuildingDataSearchService } from '../services/building-data-search.service';
import { FittingDataFilter } from '../models/fitting-data-filter.model';

@Injectable({ providedIn: SharedContentProvidersBuildingDataDataAccessModule })
export class BuildingDataSearchAdapter implements ContentSearchAdapter {
  constructor(private buildingDataSearchService: BuildingDataSearchService) {}
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;
  contentFilters = [];

  runSearchQuery(searchParams: SearchParams): Observable<SearchResults> {
    const fittingDataFilter: FittingDataFilter = {
      searchWords: searchParams.searchTerm,
      recordCount: 1000,
      startRecordIndex: 0,
      productDisciplineID: 2,
      unitsOriginID: 1,
    };
    return this.buildingDataSearchService.search(fittingDataFilter).pipe(
      map((items) => {
        const mapped: SearchResults = {
          data: items.map((item) => ({ id: item.fittingEntryID, ...item })),
        };
        return mapped;
      })
    );
  }
}
