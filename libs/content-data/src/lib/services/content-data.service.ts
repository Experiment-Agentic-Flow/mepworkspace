import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { LogsFacade } from '@hcworkspace/logger';
import { StateService } from '../application-services/state.service';
import { TicksheetService, CreateJobItemModel } from '@hcworkspace/persist';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { GridColumn } from '../models/grid-column.model';
import { SearchResultsViewModel } from '../models/search-view.model';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';

@Injectable({
  providedIn: 'root'
})
export class ContentDataService {
  constructor(
    private ticksheetService: TicksheetService,
    private luckinsSearchService: LuckinsSearchService,
    private contentDataStateService: StateService,
    private logsFacade: LogsFacade,
  ) {
  }

  private itemToSearch: BehaviorSubject<string> = new BehaviorSubject(null);
  onItemToSearch = this.itemToSearch.asObservable();

  private jobItemSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  jobItemStatus$ = this.jobItemSource.asObservable();

  private searchItemSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  searchItemStatus$ = this.searchItemSource.asObservable();

  private fittingIdSource: BehaviorSubject<string> = new BehaviorSubject(null);
  fittingId$ = this.fittingIdSource.asObservable();

  private tsiItemCodeSource: BehaviorSubject<string> = new BehaviorSubject(null);
  tsiItemCode$ = this.tsiItemCodeSource.asObservable();

  searchItemProvided(item: string) {
    this.itemToSearch.next(item);
  }

  setJobItemStatus(status: boolean) {
    this.jobItemSource.next(status);
  }

  setSearchItemStatus(status: boolean) {
    this.searchItemSource.next(status);
  }

  setItemEntryId(id: string){
    this.contentDataStateService.isUkLicense$.subscribe( // switchMap doesn't work here
      isUkLicense => {
        if (isUkLicense) {
          this.tsiItemCodeSource.next(id);
        } else {
          this.fittingIdSource.next(id);
        }
      },
      catchError(this.handleError('setItemEntryId', null))
    );
  }

  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[] | LuckinsSearchResultsViewModel[]> {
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

  getItemDetailsAsCustomItem(id: string): Observable<CreateJobItemModel> {
    return this.contentDataStateService.isUkLicense$.pipe(
      switchMap(isUkLicense => {
        if (isUkLicense) {
          return this.luckinsSearchService.getItemDetailsAsCustomItem(id);
        }
      }),
      catchError(this.handleError('getItemDetailsAsCustomItem', null))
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
