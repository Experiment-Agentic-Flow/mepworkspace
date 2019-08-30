import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { switchMap, catchError, combineLatest, map, withLatestFrom, filter } from 'rxjs/operators';
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { LogsFacade } from '@hcworkspace/logger';
import { StateService } from '../application-services/state.service';
import { TicksheetService, TakeoffFacade } from '@hcworkspace/persist';
import { SearchResultsViewModel } from '../models/search-view.model';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { GridColumn } from '../models/grid-column.model';
import { DrawingsFacade } from '@hcworkspace/drawings';
import { watch } from 'rxjs-watcher';

@Injectable({
  providedIn: 'root'
})
export class ContentDataService {
  constructor(
    private ticksheetService: TicksheetService,
    private luckinsSearchService: LuckinsSearchService,
    private contentDataStateService: StateService,
    private logsFacade: LogsFacade,
    private takeoffFacade: TakeoffFacade,
    private drawingsFacade: DrawingsFacade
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

  searchItemProvided(item: string) {
    this.itemToSearch.next(item);
  }

  setJobItemStatus(status: boolean) {
    this.jobItemSource.next(status);
  }

  setSearchItemStatus(status: boolean) {
    this.searchItemSource.next(status);
  }

  setFittingEntryId(id:string){
    this.fittingIdSource.next(id);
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

  showTakeoffInstructions$() : Observable<boolean> {
    return  this.takeoffFacade.loaded$.pipe( 
      combineLatest(    this.drawingsFacade.activeDrawingScale$, this.takeoffFacade.allTakeoff$ ),
      watch('show takeoff instructions'),
      switchMap( ( [hasLoaded, activeDrawingScale, allTakeoff] ) => {
        if (hasLoaded && activeDrawingScale && allTakeoff.length === 0) {
          return of(true);
        }
        else {
          return of(false);
        }
      } )
    )
  }

  showScaleInstructions$(enableOST: boolean) : Observable<boolean> {
    return this.drawingsFacade.isDigitalDrawing$.pipe(
      combineLatest( this.drawingsFacade.activeDrawingScale$, this.takeoffFacade.isTicksheetCollapsed$  ), 
      watch('show scale instructions'),
      switchMap(  ( [isDigitalDrawing, activeDrawingScale,  isTicksheetCollapsed] ) => {
        return of( isDigitalDrawing && !activeDrawingScale && (enableOST && !isTicksheetCollapsed)  );
      })
    )
  }


  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(error);

      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      return of(result as T);
    };
  }
}
