import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LuckinsHttpClientService } from 'libs/luckinsmodule/src/lib/httpclient/luckins-http-client.service';
import { LuckinsConfig } from '../config/luckins.config';
import { FittingDataFilter } from '@hcworkspace/content-data';
import { SearchResultsViewModel } from '@hcworkspace/content-data';
import { ToastService } from '@hcworkspace/utils-common';
import { GridColumn } from '@hcworkspace/content-data';

@Injectable({
  providedIn: 'root'
})
export class LuckinsSearchService {
  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    searchTerm.recordCount = 10; //TODO: change this when we have it optimised
    return this.httpClient
      .post<SearchResultsViewModel[]>(this.luckinsConfig.luckinsURI + '/consumer', searchTerm)
      .pipe(catchError(this.handleError('getConfigureMaterialParts', null)));
  }

  addBDItem(): Observable<any> {
    return of(this.toastService.error('This functionality is not implemented yet'));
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
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(error);

      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      return of(result as T);
    };
  }

  constructor(
    @Inject(LuckinsConfig) private luckinsConfig: LuckinsConfig,
    private httpClient: LuckinsHttpClientService,
    private logsFacade: LogsFacade,
    private toastService: ToastService
  ) {}
}
