import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, Router, RouterStateSnapshot } from '@angular/router';
import { LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, merge, Observable, throwError, zip } from 'rxjs';
import { filter, mapTo, switchMap, switchMapTo, take, tap } from 'rxjs/operators';
import * as LabEqActions from 'libs/ecui/shared/labor-equip-databases/data-access/src/lib/+state/labeqdb.actions';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

@Injectable({
  providedIn: 'root',
})

export class RatetableMemberResolverService implements Resolve<boolean> {

  constructor(
    private labEqDbFacade: LabEqDbsFacade,
    private actions$: Actions,
    private toastService: ToastService,
    private router: Router,
  ) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    // this.labEqDbFacade.loadAllRatetableMembers();

    this.labEqDbFacade.selectedRatetableId$.pipe(take(1)).subscribe((selectedRatetableId) => {
      if (selectedRatetableId) {
        this.labEqDbFacade.loadAllRatetableMembers(selectedRatetableId);
      } else {
        this.labEqDbFacade.selectedDbId$.pipe(take(1)).subscribe((selectedDbId) => {
          if (selectedDbId) {
            this.router.navigate(["labor/tables/" + selectedDbId]);
          }
        }
        )
      }
    });

    const success$ =
      this.actions$.pipe(
        ofType(LabEqActions.RatetableMembersLoaded),
        switchMapTo(this.labEqDbFacade.ratetableMembersLoaded$),
        filter((loaded) => loaded === true),
        mapTo(true)
      );

    const error$ =
      this.actions$.pipe(
        ofType(LabEqActions.RatetableMembersLoadError),
        tap((action) => this.toastService.error('Unable to load Ratetable Members')),
        switchMap((action) => throwError(action))
      );

    return merge(success$, error$).pipe(take(1));
  }
}
