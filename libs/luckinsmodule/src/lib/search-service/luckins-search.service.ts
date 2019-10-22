import { LuckinsHttpClientService } from './../httpclient/luckins-http-client.service';
import { Injectable, Inject } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LuckinsConfig } from '../config/luckins.config';
import { LuckinsSearchResultsViewModel, LuckinsFittingViewModel, LuckinsDataFilter} from '@hcworkspace/content-data';
import { GridColumn } from '@hcworkspace/content-data';

@Injectable({
  providedIn: 'root'
})
export class LuckinsSearchService {
  getItemDetails(itemId: string): Observable<LuckinsFittingViewModel> {
    return this.httpClient
      .get<LuckinsFittingViewModel>(this.luckinsConfig.luckinsURI + '/luckins/itemdetail/' + itemId)
      .pipe(catchError(this.handleError('get Luckins ItemDetails', null)));
  }

  getContentData(searchTerm: LuckinsDataFilter): Observable<LuckinsSearchResultsViewModel[]> {
    return this.httpClient
      .post<LuckinsSearchResultsViewModel[]>(this.luckinsConfig.luckinsURI + '/luckins', searchTerm)
      .pipe(catchError(this.handleError('get Luckins ContentData', null)));
  }

  getMore(params: any, items: LuckinsSearchResultsViewModel[]): Observable<any>{
    return this.httpClient.post(this.luckinsConfig.luckinsURI + '/luckins/moreResults' + params, items)
    .pipe(catchError(this.handleError('get more Luckins ContentData', null)));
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
