import { Injectable } from '@angular/core';
import {
  ContentSearchAdapter,
  SearchParams,
  SearchResults,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { BuildingDataSearchService } from '../services/building-data-search.service';
import { HcuiContentProviderBuildingDataDataAccessModule } from '../hcui-content-provider-building-data-data-access.module';

@Injectable({ providedIn: HcuiContentProviderBuildingDataDataAccessModule })
export class BuildingDataSearchAdapter implements ContentSearchAdapter {
  constructor(private buildingDataSearchService: BuildingDataSearchService) {}
  paginationMode: 'client' | 'server' = 'client';
  filterCategoriesSupported = false;
  keywordSearchSupported = true;
  resultsFilteringSupported = false;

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
