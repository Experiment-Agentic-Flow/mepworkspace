import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, Router, RouterStateSnapshot } from '@angular/router';
import { LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Actions, ofType } from '@ngrx/effects';
import { merge, Observable, throwError } from 'rxjs';
import { filter, mapTo, switchMap, switchMapTo, take, tap } from 'rxjs/operators';
import * as LabEqActions from 'libs/ecui/shared/labor-equip-databases/data-access/src/lib/+state/labeqdb.actions';

@Injectable({
  providedIn: 'root',
})
export class DatabaseTablesResolver implements Resolve<boolean> {
  constructor(
    private labEqDbFacade: LabEqDbsFacade,
    private actions$: Actions,
    private toastService: ToastService,
    private router: Router
  ) {}
  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | Observable<boolean> | Promise<boolean> {
    let selectedDbId: string;

    this.labEqDbFacade.selectedDbId$.pipe(take(1)).subscribe((dbId) => {
      selectedDbId = dbId;
      //if(selectedDbId){
      this.labEqDbFacade.loadAllTrades(selectedDbId);
      // }
      // else{
      //   this.router.navigate(['labor/databases']);
      // }
    });
    const success$ = this.actions$.pipe(
      ofType(LabEqActions.TradesLoaded),
      switchMapTo(this.labEqDbFacade.tradesLoaded$),
      filter((loaded) => loaded === true),
      mapTo(true)
    );

    const error$ = this.actions$.pipe(
      ofType(LabEqActions.TradesLoadError),
      tap((action) => this.toastService.error('Unable to load Labor Equipment Database Tables')),
      switchMap((action) => throwError(action))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
