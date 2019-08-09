import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { SearchResultsViewModel } from '../models/searchView-model';
import { TicksheetService } from './ticksheet.service';
import { switchMap, catchError } from 'rxjs/operators';
import { LicenseFacade } from '../../+state/license/license.facade';
import { LuckinsSearchService } from './luckinsSearch.service';
import { FittingDataFilter } from '../../item/models/fittingDataFilter.model';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable({
  providedIn: 'root'
})
export class ContentDataService {
  constructor(
    private ticksheetService: TicksheetService,
    private luckinsSearchService: LuckinsSearchService,
    private licenseFacade: LicenseFacade,
    private logsFacade: LogsFacade
  ) {}

  private itemToSearch: BehaviorSubject<string> = new BehaviorSubject(null);
  onItemToSearch = this.itemToSearch.asObservable();

  searchItemProvided(id: string) {
    this.itemToSearch.next(id);
  }

  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.licenseFacade.isUkLicenseFlag$.pipe(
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
