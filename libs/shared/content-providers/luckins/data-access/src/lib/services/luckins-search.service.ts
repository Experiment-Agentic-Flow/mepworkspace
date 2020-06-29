import { catchError } from 'rxjs/operators';
import { LuckinsHttpClientService } from '../http-client/luckins-http-client.service';
import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError, BehaviorSubject } from 'rxjs';
import { LuckinsFittingViewModel } from '../models/luckins-fitting-view.model';
import { LuckinsDataFilter } from '../models/luckins-data-filter.model';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';
import { LuckinsDataAccessConfig } from '../config/luckins-data-access.config';
import { LuckinsItemPriceViewModel } from '../models/luckins-item-price-view.model';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable({
  providedIn: 'root'
})
export class LuckinsSearchService {
  constructor(
    @Inject(LuckinsDataAccessConfig) private config: LuckinsDataAccessConfig,
    private luckinsHttpClient: LuckinsHttpClientService,
    private logsFacade: LogsFacade
  ) {}

  getItemDetails(itemId: string): Observable<LuckinsFittingViewModel> {
    return this.luckinsHttpClient
      .get<LuckinsFittingViewModel>(this.config.luckinsURI + '/luckins/itemdetail/' + itemId)
      .pipe(catchError(error => this.handleError('get Luckins ItemDetails', error)));
  }

  getContentData(searchTerm: LuckinsDataFilter): Observable<LuckinsSearchResultsViewModel[]> {
    return this.luckinsHttpClient
      .post(this.config.luckinsURI + '/luckins', searchTerm)
      .pipe(catchError(error => this.handleError('get Luckins ContentData', error)));
  }

  getMore(items: LuckinsSearchResultsViewModel[]): Observable<LuckinsSearchResultsViewModel[]> {
    return this.luckinsHttpClient
      .post(this.config.luckinsURI + '/luckins/moreResults', items)
      .pipe(catchError(error => this.handleError('get more Luckins ContentData', error)));
  }

  getItemPrice(itemId: string): Observable<LuckinsItemPriceViewModel> {
    return this.luckinsHttpClient
      .get<string>(this.config.luckinsURI + '/luckins/fetchDataPrice/' + itemId)
      .pipe(catchError(error => this.handleError('get Luckins fetchDataPrice', error)));
  }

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

  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
