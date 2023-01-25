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

export class RateTableMemberResolverService implements Resolve<boolean> {

  constructor(
    private labEqDbFacade: LabEqDbsFacade,
    private actions$: Actions,
    private toastService: ToastService,
    private router: Router,
  ) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    // let's see which labeq database we really are trying to load
    let rateTableId = "";
    if (route?.params)
      rateTableId = route.params["rateTableId"];

    this.labEqDbFacade.selectedRateTableId$.pipe(take(1)).subscribe((selectedRateTableId) => {

      if ((selectedRateTableId && rateTableId === selectedRateTableId) || ! rateTableId){
        this.labEqDbFacade.loadAllRateTableMembers(selectedRateTableId);
      } else if (rateTableId) {
        // ...but not if user bookmarks a page and returns to the bookmark.
        // OK, likely this is a bookmarked direct URL.
        // So we can make this the selectedRateTableId and try again 
        this.labEqDbFacade.setSelectedRateTableId(rateTableId);
        this.router.navigate(["labor/ratetable/" + rateTableId]);        
      } else {

      }
    });

    const success$ =
      this.actions$.pipe(
        ofType(LabEqActions.RateTableMembersLoaded),
        switchMapTo(this.labEqDbFacade.rateTableMembersLoaded$),
        filter((loaded) => loaded === true),
        mapTo(true)
      );

    const error$ =
      this.actions$.pipe(
        ofType(LabEqActions.RateTableMembersLoadError),
        tap((action) => this.toastService.error('Unable to load RateTable Members')),
        switchMap((action) => throwError(action))
      );

    return merge(success$, error$).pipe(take(1));
  }
}
