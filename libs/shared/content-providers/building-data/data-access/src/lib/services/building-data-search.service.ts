import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { SearchResultsViewModel } from '../models/search-results-view.model';
import { BuildingDataDataAccessConfig } from '../config/building-data-access.config';
import { BuildingDataItemDetailsViewModel } from '../models/building-data-item-details-view.model';
import { UpdateFittingItemLaborViewModel } from '../models/update-fitting-item-labor-view.model';

@Injectable({ providedIn: 'root' })
export class BuildingDataSearchService {
  constructor(
    @Inject(BuildingDataDataAccessConfig) private config: BuildingDataDataAccessConfig,
    private httpClient: HttpClient
  ) {}

  search(searchFilter: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.httpClient.post<SearchResultsViewModel[]>(this.config.buildingDataURI, searchFilter);
  }

  getItemDetails(itemId: string, laborUnits: any): Observable<BuildingDataItemDetailsViewModel> {
    return this.httpClient.get<BuildingDataItemDetailsViewModel>(
      `${this.config.buildingDataURI}/buildingdataitemdetails/${itemId}/${laborUnits}`
    );
  }

  getFittingItemsLaborByLaborUnits(
    laborUnits: any,
    fittingItems: UpdateFittingItemLaborViewModel[]
  ): Observable<UpdateFittingItemLaborViewModel[]> {
    return this.httpClient.post<UpdateFittingItemLaborViewModel[]>(
      `${this.config.buildingDataURI}/getfittingitemslaborbylaborunits/${laborUnits}`,
      fittingItems
    );
  }
}
