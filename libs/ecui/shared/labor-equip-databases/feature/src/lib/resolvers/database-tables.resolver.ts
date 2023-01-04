import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, Router, RouterStateSnapshot } from '@angular/router';
import { LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, merge, Observable, throwError, zip } from 'rxjs';
import { filter, mapTo, switchMap, switchMapTo, take, tap } from 'rxjs/operators';
import * as LabEqActions from 'libs/ecui/shared/labor-equip-databases/data-access/src/lib/+state/labeqdb.actions';

@Injectable({
  providedIn: 'root',
})
export class DatabaseTablesResolver implements Resolve<boolean> {
  constructor(
    private labEqDbFacade: LabEqDbsFacade,
    private actions$: Actions,
    private router: Router
  ) { }
  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Observable<boolean> | Promise<boolean> {

    this.labEqDbFacade.selectedDb$.pipe(take(1)).subscribe((currentDb) => {
      let selectedDbId = currentDb.id;
      if(selectedDbId){
      this.labEqDbFacade.loadAllTrades(selectedDbId);
      this.labEqDbFacade.loadAllCrews(selectedDbId);
      this.labEqDbFacade.loadBlendedRateTable(selectedDbId);      
      this.labEqDbFacade.loadAllRateTables(selectedDbId);
      } else {
        this.router.navigate(['labor/databases']);
      }
    });
   
   const success$ = zip(
    this.actions$.pipe(ofType(LabEqActions.TradesLoaded)),
    this.actions$.pipe(ofType(LabEqActions.CrewsLoaded)),
    this.actions$.pipe(ofType(LabEqActions.BlendedRateTablesLoaded)),
    this.actions$.pipe(ofType(LabEqActions.RateTablesLoaded))
  ).pipe(switchMapTo(combineLatest([this.labEqDbFacade.tradesLoaded$, this.labEqDbFacade.crewsLoaded$, this.labEqDbFacade.blendedRateTablesLoaded$, this.labEqDbFacade.rateTablesLoaded$])),
    filter(([tradesLoaded, crewsLoaded, blendedRateTableLoded, ratetablesLoaded]) => tradesLoaded && crewsLoaded && blendedRateTableLoded && ratetablesLoaded),

    mapTo(true)
  );

  const error$ = merge(
    this.actions$.pipe(ofType(LabEqActions.TradesLoadError)),
    this.actions$.pipe(ofType(LabEqActions.CrewLoadError)),
    this.actions$.pipe(ofType(LabEqActions.BlendedRateTableLoadError)),
    this.actions$.pipe(ofType(LabEqActions.RateTablesLoadError))
  ).pipe(switchMapTo(combineLatest([this.labEqDbFacade.tradesError$, this.labEqDbFacade.crewsError$, this.labEqDbFacade.blendedRateTableError$, this.labEqDbFacade.rateTableError$])),
    filter(([tradesError, crewsError, blendedRateTableError, ratetablesError]) => tradesError || crewsError || blendedRateTableError || ratetablesError),
    mapTo(true)
  );
  
    return merge(success$, error$).pipe(take(1));
  }
}
