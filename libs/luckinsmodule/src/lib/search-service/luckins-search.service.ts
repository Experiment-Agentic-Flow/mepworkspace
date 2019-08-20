import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LuckinsHttpClientService } from 'libs/luckinsmodule/src/lib/httpclient/luckins-http-client.service';
import { LuckinsConfig } from '../config/luckins.config';
import { FittingDataFilter } from '@hcworkspace/content-data';
import { SearchResultsViewModel } from '@hcworkspace/content-data';
import { CreateCustomBDItemModel } from 'libs/persist/src/lib/ticksheet/models/custombditem-model';
import { CreateJobItemModel } from 'libs/persist/src/lib/ticksheet/models/newitem-model';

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

  addCustomItem(customItem: CreateJobItemModel, estimateId: string, takeoffPicklistId: string): Observable<string> {
    customItem.estimateId = estimateId;
    customItem.picklistId = takeoffPicklistId;
    return this.httpClient.post<string>(this.luckinsConfig.luckinsURI + '/picklist/addjobitem/', customItem, {
      responseType: 'text' as 'json'
    });
  }

  addBDItem(fittingId: string, estimateId: string, picklistId: string): Observable<string> {
    const payload: CreateCustomBDItemModel = {
      fittingEntryID: fittingId,
      estimateId: estimateId,
      picklistId: picklistId
    };
    return this.httpClient.post<string>(this.luckinsConfig.luckinsURI + '/picklist/addcustombditem/', payload, {
      responseType: 'text' as 'json'
    });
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
