import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { LogsFacade } from '@hcworkspace/logger';
import { StateService } from '../application-services/state.service';
import { TicksheetService } from '@hcworkspace/persist';
import { SearchResultsViewModel } from '../models/search-view.model';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { GridColumn } from '../models/grid-column.model';

@Injectable({
  providedIn: 'root'
})
export class ContentDataService {
  constructor(
    private ticksheetService: TicksheetService,
    private luckinsSearchService: LuckinsSearchService,
    private contentDataStateService: StateService,
    private logsFacade: LogsFacade
  ) {}

  private itemToSearch: BehaviorSubject<string> = new BehaviorSubject(null);
  onItemToSearch = this.itemToSearch.asObservable();

  private jobItemSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  jobItemStatus$ = this.jobItemSource.asObservable();

  private searchItemSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  searchItemStatus$ = this.searchItemSource.asObservable();

  searchItemProvided(id: string) {
    this.itemToSearch.next(id);
  }

  setJobItemStatus(status: boolean) {
    this.jobItemSource.next(status);
  }

  setSearchItemStatus(status: boolean) {
    this.searchItemSource.next(status);
  }

  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.contentDataStateService.isUkLicense$.pipe(
      switchMap(isUkLicense => {
        if (isUkLicense) {
          return this.luckinsSearchService.getContentData(searchTerm);
        } else {
          return this.ticksheetService.getContentData(searchTerm);
        }
      }),
      catchError(this.handleError('getConfigureMaterialParts', null))
    );
  }

  addBDItem(fittingId: string, estimateId: string, picklistId: string): Observable<string> {
    return this.contentDataStateService.isUkLicense$.pipe(
      switchMap(isUkLicense => {
        if (isUkLicense) {
          //TODO: is there another DB for Luckins?
          return this.luckinsSearchService.addBDItem();
        } else {
          return this.ticksheetService.addBDItem(fittingId, estimateId, picklistId);
        }
      })
    );
  }

  getGridColumns(): Observable<GridColumn[]> {
    return this.contentDataStateService.isUkLicense$.pipe(
      switchMap(isUkLicense => {
        if (isUkLicense) {
          return this.luckinsSearchService.getColumns();
        } else {
          return this.ticksheetService.getColumns();
        }
      }),
      catchError(this.handleError('getGridColumns', null))
    );
  }

  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(error);

      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      return of(result as T);
    };
  }
}
