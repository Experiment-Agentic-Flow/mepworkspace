import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { SearchResultsViewModel } from '../models/search-results-view.model';
import { BuildingDataDataAccessConfig } from '../config/building-data-access.config';

@Injectable({ providedIn: 'root' })
export class BuildingDataSearchService {
  constructor(@Inject(BuildingDataDataAccessConfig) private config: BuildingDataDataAccessConfig,private httpClient: HttpClient) {}

  search(searchFilter: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.httpClient.post<SearchResultsViewModel[]>(this.config.buildingDataURI, searchFilter)
  }

  getExtendedDetails(id: string) {
  }
}
