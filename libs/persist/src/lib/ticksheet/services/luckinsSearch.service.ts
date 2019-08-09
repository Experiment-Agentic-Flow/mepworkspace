import { Injectable, Inject } from '@angular/core';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { HttpClient } from '@angular/common/http';
import { LogsFacade } from '@hcworkspace/logger';
import { PersistConfig } from '../../config/models/PersistConfig';
import { Observable, of } from 'rxjs';
import { FittingDataFilter } from '../../item/models/fittingDataFilter.model';
import { SearchResultsViewModel } from '../models/searchView-model';
import { catchError } from 'rxjs/operators';
import { LuckinshttpclientService } from 'libs/luckinsmodule/src/lib/httpclient/luckinshttpclient.service';

@Injectable({
  providedIn: 'root'
})
export class LuckinsSearchService {

  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    searchTerm.recordCount = 10; //TODO: change this when we have it optimised 
    return this.httpClient
      .post<SearchResultsViewModel[]>(this.env.luckinsURI + '/consumer', searchTerm)
      .pipe(catchError(this.handleError('getConfigureMaterialParts', null)));
  }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(error);

      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      return of(result as T);
    };
  }

  constructor(
    @Inject(PersistConfigService) private env: PersistConfig,
    private httpClient: LuckinshttpclientService,
    private logsFacade: LogsFacade
  ) {}
}
