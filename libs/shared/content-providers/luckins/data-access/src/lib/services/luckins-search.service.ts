import { LuckinsHttpClientService } from '../http-client/luckins-http-client.service';
import { Injectable, Inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { LuckinsFittingViewModel } from '../models/luckins-fitting-view.model';
import { LuckinsDataFilter } from '../models/luckins-data-filter.model';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';
import { LuckinsDataAccessConfig } from '../config/luckins-data-access.config';
import { LuckinsItemPriceViewModel } from '../models/luckins-item-price-view.model';

@Injectable({
  providedIn: 'root'
})
export class LuckinsSearchService {
  constructor(
    @Inject(LuckinsDataAccessConfig) private config: LuckinsDataAccessConfig,
    private luckinsHttpClient: LuckinsHttpClientService,
  ) {}

  search(searchTerm: LuckinsDataFilter): Observable<LuckinsSearchResultsViewModel[]> {
    return this.luckinsHttpClient
      .post<LuckinsSearchResultsViewModel[]>(this.config.luckinsURI + '/luckins', searchTerm);
  }

  lookupItems(items: LuckinsSearchResultsViewModel[]): Observable<LuckinsSearchResultsViewModel[]> {
    return this.luckinsHttpClient
      .post<LuckinsSearchResultsViewModel[]>(this.config.luckinsURI + '/luckins/moreResults', items);
  }

  getItemDetails(itemId: string): Observable<LuckinsFittingViewModel> {
    return this.luckinsHttpClient
      .get<LuckinsFittingViewModel>(this.config.luckinsURI + '/luckins/itemdetail/' + itemId);
  }

  getItemPrice(itemId: string): Observable<LuckinsItemPriceViewModel> {
    return this.luckinsHttpClient
      .get<LuckinsItemPriceViewModel>(this.config.luckinsURI + '/luckins/fetchDataPrice/' + itemId);
  }

  // Remove once the old content search is retired.
  getColumns(): Observable<{ dataField: string, caption:string }[]> {
    return of([
      {
        dataField: 'catalogueNumber',
        caption: 'Catalogue Number'
      },
      {
        dataField: 'description',
        caption: 'Description'
      },
      {
        dataField: 'size',
        caption: 'Size'
      },
      {
        dataField: 'finish',
        caption: 'Finish'
      },
      {
        dataField: 'price',
        caption: 'Price'
      },
      {
        dataField: 'per',
        caption: 'Per'
      }
    ]);
  }
}
