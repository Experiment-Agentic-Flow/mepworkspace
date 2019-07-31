import { Injectable, Inject } from '@angular/core';
import { TicksheetBaseService } from './factory/ticksheetBaseService';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { HttpClient } from '@angular/common/http';
import { EstimatesFacade } from '../../+state/estimates/estimates/estimates.facade';
import { LogsFacade } from '@hcworkspace/logger';
import { PersistConfig } from '../../config/models/PersistConfig';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { FittingDataFilter } from '../../item/models/fittingDataFilter.model';
import { SearchResultsViewModel } from '../models/searchView-model';
import { flatMap, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class LuckinsticksheetService implements TicksheetBaseService {
  private itemToSearch: BehaviorSubject<string> = new BehaviorSubject(null);
  onItemToSearch = this.itemToSearch.asObservable();

  searchItemProvided(id: string) {
    this.itemToSearch.next(id);
  }

  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.estimatesFacade.selectedEstimateMeasurementSystem$.pipe(
      flatMap(() => {
        return this.httpClient
          .post<SearchResultsViewModel[]>(
            "https://dev-services.trimbleplatform.ninja/luckinsservice" + '/consumer',
            searchTerm
          )
          .pipe(catchError(this.handleError('getConfigureMaterialParts', null)));
      })
    );
  }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(error);

      this.loogsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      return of(result as T);
    };
  }

  constructor(
    @Inject(PersistConfigService) private env: PersistConfig,
    private httpClient: HttpClient,
    private estimatesFacade: EstimatesFacade,
    private loogsFacade: LogsFacade
  ) {}
}
