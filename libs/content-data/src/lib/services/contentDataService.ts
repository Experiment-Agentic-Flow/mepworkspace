import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { LogsFacade } from '@hcworkspace/logger';
import { ContentDataStateService } from '../application-services/state.service';
import { TicksheetService } from '@hcworkspace/persist';
import { SearchResultsViewModel } from '../models/searchView-model';
import { FittingDataFilter } from '../models/fittingDataFilter.model';

@Injectable({
  providedIn: 'root'
})
export class ContentDataService {
  constructor(
    private ticksheetService: TicksheetService,
    private luckinsSearchService: LuckinsSearchService,
    private contentDataStateService: ContentDataStateService,
    private logsFacade: LogsFacade
  ) {}

  private itemToSearch: BehaviorSubject<string> = new BehaviorSubject(null);
  onItemToSearch = this.itemToSearch.asObservable();

  searchItemProvided(id: string) {
    this.itemToSearch.next(id);
  }

  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.contentDataStateService.isUKLicense$.pipe(
      switchMap(isUkLicense => {
        if (isUkLicense) {
          return this.luckinsSearchService.getContentData(searchTerm);
        } else {
          return this.ticksheetService.getContentData(searchTerm);
        }
      }), catchError(this.handleError('getConfigureMaterialParts', null)));

  }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(error);

      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      return of(result as T);
    };
  }
}
