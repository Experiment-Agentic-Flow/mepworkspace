import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { LogsFacade } from '@hcworkspace/logger';
import { StateService } from '../application-services/state.service';
import { TicksheetService } from '@hcworkspace/persist';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { GridColumn } from '../models/grid-column.model';
import { SearchResultsViewModel, LuckinsSearchResultsViewModel } from '@hcworkspace/content-data';
import { LuckinsFittingViewModel } from '../models/luckins-fitting-view.model';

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

  private fittingIdSource: BehaviorSubject<string> = new BehaviorSubject(null);
  fittingId$ = this.fittingIdSource.asObservable();

  searchItemProvided(item: string) {
    this.itemToSearch.next(item);
  }

  setJobItemStatus(status: boolean) {
    this.jobItemSource.next(status);
  }

  setSearchItemStatus(status: boolean) {
    this.searchItemSource.next(status);
  }

  setFittingEntryId(id: string) {
    this.fittingIdSource.next(id);
  }

  getItemDetails(itemId: string): Observable<LuckinsFittingViewModel> {
    return this.contentDataStateService.isUkLicense$.pipe(
      switchMap(isUkLicense => {
        if (isUkLicense) {
          return this.luckinsSearchService.getItemDetails(itemId);
        }
      }),
      catchError(this.handleError('getItemDetails', null))
    );
  }

  getContentData(
    searchTerm: FittingDataFilter
  ): Observable<SearchResultsViewModel[] | LuckinsSearchResultsViewModel[]> {
    return this.contentDataStateService.isUkLicense$.pipe(
      switchMap(isUkLicense => {
        if (isUkLicense) {
          return this.luckinsSearchService.getContentData(searchTerm);
        } else {
          return this.ticksheetService.getContentData(searchTerm);
        }
      }),
      catchError(this.handleError('getContentData', null))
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
