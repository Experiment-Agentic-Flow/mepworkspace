import { catchError } from 'rxjs/operators';
import { LuckinsHttpClientService } from '../http-client/luckins-http-client.service';
import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError, BehaviorSubject } from 'rxjs';
import { LuckinsConfig } from '../config/luckins.config';
import { LuckinsItemPriceUpdate } from '../models/luckins-item-price-update';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { LuckinsFittingViewModel } from '../models/luckins-fitting-view.model';
import { LuckinsDataFilter } from '../models/luckins-data-filter.model';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';
import { LuckinsItemPriceViewModel } from '../models/luckins-item-price-view.model';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable({
  providedIn: 'root'
})
export class LuckinsSearchService {
  constructor(
    @Inject(LuckinsConfig) private luckinsConfig: LuckinsConfig,
    private httpClient: HttpClient,
    private luckinsHttpClient: LuckinsHttpClientService,
    private logsFacade: LogsFacade
  ) {}

  private errorSource: BehaviorSubject<any> = new BehaviorSubject(null);
  error$ = this.errorSource.asObservable();

  getItemDetails(itemId: string): Observable<LuckinsFittingViewModel> {
    return this.luckinsHttpClient
      .get<LuckinsFittingViewModel>(this.luckinsConfig.luckinsURI + '/luckins/itemdetail/' + itemId)
      .pipe(catchError(error => this.handleError('get Luckins ItemDetails', error)));
  }

  getContentData(searchTerm: LuckinsDataFilter): Observable<LuckinsSearchResultsViewModel[]> {
    return this.luckinsHttpClient
      .post<LuckinsSearchResultsViewModel[]>(this.luckinsConfig.luckinsURI + '/luckins', searchTerm)
      .pipe(catchError(error => this.handleError('get Luckins ContentData', error)));
  }

  getMore(items: LuckinsSearchResultsViewModel[]): Observable<LuckinsSearchResultsViewModel[]> {
    return this.luckinsHttpClient
      .post(this.luckinsConfig.luckinsURI + '/luckins/moreResults', items)
      .pipe(catchError(error => this.handleError('get more Luckins ContentData', error)));
  }

  getItemPrice(itemId: string): Observable<LuckinsItemPriceViewModel> {
    return this.luckinsHttpClient
      .get<string>(this.luckinsConfig.luckinsURI + '/luckins/fetchDataPrice/' + itemId)
      .pipe(catchError(error => this.handleError('get Luckins fetchDataPrice', error)));
  }



  checkForPriceUpdate(pricedItems: LuckinsItemPriceUpdate[]): Observable<LuckinsItemPriceUpdate[]> {
    return this.luckinsHttpClient
      .post(this.luckinsConfig.luckinsURI + '/luckins/checkForPriceUpdate', pricedItems)
      .pipe(catchError(error => this.handleError('get Luckins checkForPriceUpdate', error)));
  }

  applyPriceUpdate(estimateId: string, priceUpdates: LuckinsItemPriceUpdate[]): Observable<boolean> {
    
    return this.httpClient.post<boolean>(this.luckinsConfig.pricingUpdateURI + '/PriceUpdate/luckins/' + estimateId, priceUpdates)
      .pipe(catchError(error => this.handleError('apply price updates for Luckins items', error)));
  }

  // Luckins customer doesn't need id. 
  // This is the Company name.
  // This will happend when UK and potentially Swiss region is selected.
  createCustomer(customerName: string): Observable<string> {
    const headers = {
      responseType: 'text' as 'json'
    };
    return this.luckinsHttpClient
      .post<string>(this.luckinsConfig.luckinsURI + '/luckins/customer', JSON.stringify(customerName), headers)
      .pipe(catchError(error => this.handleError('Luckins createCustomer', error)));
  }

  // Create Jasper database
  // 
  createContractManagementDb(): Observable<boolean> {
    return this.luckinsHttpClient
    .post<string>(this.luckinsConfig.contractManagementURI + '/createdatabase', null)
    .pipe(catchError(error => this.handleError('create Contract Management database', error)));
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

  setError(error: any) {
    this.errorSource.next(error);
  }
  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
