import { catchError } from 'rxjs/operators';
import { LuckinsHttpClientService } from './../httpclient/luckins-http-client.service';
import { Injectable, Inject } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of, throwError } from 'rxjs';
import { LuckinsConfig } from '../config/luckins.config';
import {
  LuckinsSearchResultsViewModel,
  LuckinsFittingViewModel,
  LuckinsDataFilter,
  LuckinsItemPriceViewModel
} from '@hcworkspace/content-data';
import { GridColumn } from '@hcworkspace/content-data';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class LuckinsSearchService {
  getItemDetails(itemId: string): Observable<LuckinsFittingViewModel> {
    return this.httpClient
      .get<LuckinsFittingViewModel>(this.luckinsConfig.luckinsURI + '/luckins/itemdetail/' + itemId)
      .pipe(catchError(error => this.handleError('get Luckins ItemDetails', error)));
  }

  getContentData(searchTerm: LuckinsDataFilter): Observable<LuckinsSearchResultsViewModel[]> {
    return this.httpClient
      .post<LuckinsSearchResultsViewModel[]>(this.luckinsConfig.luckinsURI + '/luckins', searchTerm)
      .pipe(catchError(error => this.handleError('get Luckins ContentData', error)));
  }

  getMore(items: LuckinsSearchResultsViewModel[]): Observable<LuckinsSearchResultsViewModel[]> {
    return this.httpClient
      .post(this.luckinsConfig.luckinsURI + '/luckins/moreResults', items)
      .pipe(catchError(error => this.handleError('get more Luckins ContentData', error)));
  }

  getColumns(): Observable<GridColumn[]> {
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

  fetchDataPrice(itemId: string): Observable<LuckinsItemPriceViewModel> {
    return this.httpClient
      .get<string>(this.luckinsConfig.luckinsURI + '/luckins/fetchDataPrice/' + itemId)
      .pipe(catchError(error => this.handleError('get Luckins fetchDataPrice', error)));
  }

  createCustomer(customerName: string): Observable<string> {
    const headers = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      }),
      responseType: 'text' as 'json'
    };
    return this.httpClient
      .post<string>(this.luckinsConfig.luckinsURI + '/luckins/customer', JSON.stringify(customerName), headers)
      .pipe(catchError(error => this.handleError('Luckins createCustomer', error)));
  }

  createContractManagementDb(): Observable<boolean> {
    return this.httpClient
    .post<string>(this.luckinsConfig.contractManagementURI + '/createdatabase', null)
    .pipe(catchError(error => this.handleError('create Contract Management database', error)));
  }

  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }

  constructor(
    @Inject(LuckinsConfig) private luckinsConfig: LuckinsConfig,
    private httpClient: LuckinsHttpClientService,
    private logsFacade: LogsFacade
  ) {}
}
