import { LuckinsHttpClientService } from '../http-client/luckins-http-client.service';
import { Injectable, Inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { LuckinsFittingViewModel } from '../models/luckins-fitting-view.model';
import { LuckinsDataFilter } from '../models/luckins-data-filter.model';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';
import { LuckinsDataAccessConfig } from '../config/luckins-data-access.config';
import { LuckinsItemPriceViewModel } from '../models/luckins-item-price-view.model';
import { TSIUniqueIdentifierPair } from '../models/luckins-identifier-pair.model';
import { LuckinsIdentifierType } from '../models/luckins-identifier-type.enum';

@Injectable({
  providedIn: 'root'
})
export class LuckinsSearchService {
  constructor(
    @Inject(LuckinsDataAccessConfig) private config: LuckinsDataAccessConfig,
    private luckinsHttpClient: LuckinsHttpClientService
  ) {}

  search(searchParams: LuckinsDataFilter): Observable<LuckinsSearchResultsViewModel[]> {
    return this.luckinsHttpClient.post<LuckinsSearchResultsViewModel[]>(
      this.config.luckinsURI + '/luckins',
      searchParams
    );
  }

  searchByCategoryFilters(tsiUniqueIdentifierPairs: TSIUniqueIdentifierPair[], pageSize: number) {
    const body = { searchWords: '', pageSize, tsiUniqueIdentifierPairs };
    return this.luckinsHttpClient.post<LuckinsSearchResultsViewModel[]>(
      this.config.luckinsURI + '/luckins/ItemDetailsPicklist',
      body
    );
  }

  lookupItems(items: LuckinsSearchResultsViewModel[]): Observable<LuckinsSearchResultsViewModel[]> {
    return this.luckinsHttpClient.post<LuckinsSearchResultsViewModel[]>(
      this.config.luckinsURI + '/luckins/moreResults',
      items
    );
  }

  getItemDetails(itemId: string): Observable<LuckinsFittingViewModel> {
    return this.luckinsHttpClient.get<LuckinsFittingViewModel>(
      this.config.luckinsURI + '/luckins/itemdetail/' + itemId
    );
  }

  getItemPrice(itemId: string): Observable<LuckinsItemPriceViewModel> {
    return this.luckinsHttpClient.get<LuckinsItemPriceViewModel>(
      this.config.luckinsURI + '/luckins/fetchDataPrice/' + itemId
    );
  }

  getManufacturers(): Observable<any> {
    const body = [{ TSIUniqueIdentifier: '', TSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER }];
    return this.luckinsHttpClient.post(this.config.luckinsURI + '/luckins/getProductCategories', body);
  }

  getMajorRanges(manufacturerCode: string): Observable<any> {
    const body = [
      { TSIUniqueIdentifier: manufacturerCode, TSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER }
    ];
    return this.luckinsHttpClient.post(this.config.luckinsURI + '/luckins/getProductCategories', body);
  }

  getMinorRanges(manufacturerCode: string, majorRangeCode: string): Observable<any> {
    const body: any = [
      { TSIUniqueIdentifier: manufacturerCode, TSIUniqueIdentifierType: LuckinsIdentifierType.INFORMATION_PROVIDER },
      { TSIUniqueIdentifier: majorRangeCode, TSIUniqueIdentifierType: LuckinsIdentifierType.PRODUCT_RANGE_MAJOR }
    ];
    return this.luckinsHttpClient.post(this.config.luckinsURI + '/luckins/getProductCategories', body);
  }

  getProductCategories(tsiUniqueIdentifierPairs: TSIUniqueIdentifierPair[]): Observable<any> {
    return this.luckinsHttpClient.post(
      this.config.luckinsURI + '/luckins/getProductCategories',
      tsiUniqueIdentifierPairs
    );
  }

  // Remove once the old content search is retired.
  getColumns(): Observable<{ dataField: string; caption: string }[]> {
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
