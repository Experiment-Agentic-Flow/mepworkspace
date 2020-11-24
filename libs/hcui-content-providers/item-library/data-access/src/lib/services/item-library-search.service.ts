import { Injectable, Inject } from '@angular/core';
import { Observable} from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ItemLibraryDataAccessConfig } from '../config/item-library-access.config';
import { ItemLibrarySearchResultsViewModel } from '../models/item-library-search-results-view.model';

@Injectable({
  providedIn: 'root'
})
export class ItemLibrarySearchService {
  
  constructor(
    @Inject(ItemLibraryDataAccessConfig) private config: ItemLibraryDataAccessConfig,
    private httpClient: HttpClient
  ) { }

  search(searchFilter: string): Observable<ItemLibrarySearchResultsViewModel[]> {
    //escape characters to pass in url
    searchFilter = encodeURIComponent(searchFilter);

    const url = `${this.config.itemLibraryURI}/parts/${searchFilter}`;
    return this.httpClient.get<ItemLibrarySearchResultsViewModel[]>(url);
  }

  getItemDetails(itemId: string): Observable<ItemLibrarySearchResultsViewModel> {
    const url = `${this.config.itemLibraryURI}/getpart/${itemId}`;
    return this.httpClient.get<ItemLibrarySearchResultsViewModel>(url);
  }

}
