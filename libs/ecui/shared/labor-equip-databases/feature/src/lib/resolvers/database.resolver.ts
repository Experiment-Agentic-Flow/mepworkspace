import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { of, throwError, merge } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { mapTo, filter, switchMap, take, withLatestFrom, map, tap, switchMapTo } from 'rxjs/operators';
import { LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import * as LabEqActions from 'libs/ecui/shared/labor-equip-databases/data-access/src/lib/+state/labeqdb.actions';
import { TranslocoService } from "@ngneat/transloco";

@Injectable({
  providedIn: 'root',
})
export class DatabaseResolver implements Resolve<boolean> {
  constructor(
    private labEqDbFacade: LabEqDbsFacade,
    private actions$: Actions,
    private toastService: ToastService,
    private router: Router,
    private translation: TranslocoService
  ) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    this.labEqDbFacade.loadAllLabEqDbs();

    //need to wait for resolver in this instance if needed we can add additional logic to skip wait
    const success$ =
      this.actions$.pipe(
        ofType(LabEqActions.LabEqDbsLoaded),
        switchMapTo(this.labEqDbFacade.databasesLoaded$),
        filter((loaded) => loaded === true),
        mapTo(true)
      );

    const error$ =
      this.actions$.pipe(
        ofType(LabEqActions.LabEqDbsLoadError),
        tap((action) => this.toastService.error(this.translation.translate("labeq.databases.loadFailed"))),
        switchMap((action) => throwError(action))
      );

    return merge(success$, error$).pipe(take(1));
  }
}
