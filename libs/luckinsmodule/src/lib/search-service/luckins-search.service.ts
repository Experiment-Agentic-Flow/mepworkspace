import { Injectable, Inject } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LuckinsHttpClientService } from 'libs/luckinsmodule/src/lib/httpclient/luckins-http-client.service';
import { LuckinsConfig } from '../config/luckins.config';
import { FittingDataFilter, LuckinsSearchResultsViewModel } from '@hcworkspace/content-data';
import { GridColumn } from '@hcworkspace/content-data';
import { LuckinsFittingViewModel } from 'libs/content-data/src/lib/models/luckins-fitting-view.model';

@Injectable({
  providedIn: 'root'
})
export class LuckinsSearchService {
  getItemDetails(itemId: string): Observable<LuckinsFittingViewModel> {
    return this.httpClient
      .get<LuckinsFittingViewModel>(this.luckinsConfig.luckinsURI + '/consumer/itemdetail/' + itemId)
      .pipe(catchError(this.handleError('getItemDetails', null)));
  }

  getContentData(searchTerm: FittingDataFilter): Observable<LuckinsSearchResultsViewModel[]> {
    searchTerm.recordCount = 10; //TODO: change this when we have it optimised
    return this.httpClient
      .post<LuckinsSearchResultsViewModel[]>(this.luckinsConfig.luckinsURI + '/consumer', searchTerm)
      .pipe(catchError(this.handleError('getContentData', null)));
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
    private logsFacade: LogsFacade
  ) {}
}
