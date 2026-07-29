import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import {
  BlendedRateTableLoadError,
  BlendedRateTablesLoaded,
  CrewLoadError,
  CrewsLoaded,
  LabEqDbsFacade,
  RateTablesLoaded,
  RateTablesLoadError,
  TradesLoaded,
  TradesLoadError,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, merge, Observable, throwError, zip } from 'rxjs';
import { filter, mapTo, switchMap, switchMapTo, take, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DatabaseTablesResolver {
  constructor(
    private labEqDbFacade: LabEqDbsFacade,
    private actions$: Actions,
    private router: Router
  ) {}
  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Observable<boolean> | Promise<boolean> {
    // let's see which labeq database we really are trying to load
    let databaseId = '';
    if (route?.params) {
      databaseId = route.params['databaseId'];
    }

    this.labEqDbFacade.selectedDbId$.pipe(take(1)).subscribe((selectedDbId) => {
      // usually we would expect the selectedDbId to be the same as the id in the route...
      if ((selectedDbId && databaseId === selectedDbId) || !databaseId) {
        this.labEqDbFacade.loadAllLabEqDbs();
        this.labEqDbFacade.loadAllTrades(selectedDbId);
        this.labEqDbFacade.loadAllCrews(selectedDbId);
        this.labEqDbFacade.loadBlendedRateTable(selectedDbId);
        this.labEqDbFacade.loadAllRateTables(selectedDbId);
      } else if (databaseId) {
        // ...but not if user bookmarks a page and returns to the bookmark.
        // OK, likely this is a bookmarked direct URL.
        // So we can make this the selectedDbId and try again
        this.labEqDbFacade.setSelectedDbId(databaseId);
        this.router.navigate(['labor/tables/' + databaseId]);
      } else {
        // fallback
        this.router.navigate(['labor/databases/list']);
      }
    });

    const success$ = zip(
      this.actions$.pipe(ofType(TradesLoaded)),
      this.actions$.pipe(ofType(CrewsLoaded)),
      this.actions$.pipe(ofType(BlendedRateTablesLoaded)),
      this.actions$.pipe(ofType(RateTablesLoaded))
    ).pipe(
      switchMapTo(
        combineLatest([
          this.labEqDbFacade.tradesLoaded$,
          this.labEqDbFacade.crewsLoaded$,
          this.labEqDbFacade.blendedRateTablesLoaded$,
          this.labEqDbFacade.rateTablesLoaded$,
        ])
      ),
      filter(
        ([tradesLoaded, crewsLoaded, blendedRateTableLoded, ratetablesLoaded]) =>
          tradesLoaded && crewsLoaded && blendedRateTableLoded && ratetablesLoaded
      ),

      mapTo(true)
    );

    const error$ = merge(
      this.actions$.pipe(ofType(TradesLoadError)),
      this.actions$.pipe(ofType(CrewLoadError)),
      this.actions$.pipe(ofType(BlendedRateTableLoadError)),
      this.actions$.pipe(ofType(RateTablesLoadError))
    ).pipe(
      switchMapTo(
        combineLatest([
          this.labEqDbFacade.tradesError$,
          this.labEqDbFacade.crewsError$,
          this.labEqDbFacade.blendedRateTableError$,
          this.labEqDbFacade.rateTableError$,
        ])
      ),
      filter(
        ([tradesError, crewsError, blendedRateTableError, ratetablesError]) =>
          tradesError || crewsError || blendedRateTableError || ratetablesError
      ),
      mapTo(true)
    );

    return merge(success$, error$).pipe(take(1));
  }
}
