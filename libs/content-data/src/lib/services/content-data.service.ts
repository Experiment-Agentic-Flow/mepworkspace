import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { switchMap, catchError, combineLatest, map, withLatestFrom, filter } from 'rxjs/operators';
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { LogsFacade } from '@hcworkspace/logger';
import { StateService } from '../application-services/state.service';
import { TicksheetService, TakeoffFacade } from '@hcworkspace/persist';
import { SearchResultsViewModel } from '../models/search-view.model';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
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

  searchItemProvided(id: string) {
    this.itemToSearch.next(id);
  }

  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.contentDataStateService.isUkLicense$.pipe(
      switchMap(isUkLicense => {
        if (isUkLicense) {
          return this.luckinsSearchService.getContentData(searchTerm);
        } else {
          return this.ticksheetService.getContentData(searchTerm);
        }
      }), catchError(this.handleError('getConfigureMaterialParts', null)));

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
