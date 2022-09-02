import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { take, switchMapTo, filter, switchMap } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { of, throwError, merge } from 'rxjs';
import { PicklistsFacade, PicklistsActionTypes } from '@hcworkspace/hcui/legacy/picklist/data-access';
@Injectable({
  providedIn: 'root',
})
export class PicklistSetupEstimateResolver implements Resolve<any> {
  constructor(private picklistfacade: PicklistsFacade, private actions$: Actions) {}

  resolve() {
    //devnote: our resolver here is holding off the rendering of the systemupdate component until this is loaded
    this.picklistfacade.loadPicklistsForTenant();

    //note loadedPicklistsForTenantwill always have a value so need to verify it is true first
    //requires setting loaded to false before checking if it's true because it could be true
    //to start with and load did not actually occur
    //return this.picklistfacade.loadedPicklistsForTenant$.pipe(take(1));

    const success$ = this.actions$.pipe(
      ofType(PicklistsActionTypes.PicklistsLoadedForTenant),
      switchMapTo(this.picklistfacade.loadedPicklistsForTenant$),
      filter((loaded) => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(PicklistsActionTypes.PicklistsLoadErrorForTenant),
      switchMap((error) => throwError(error))
    );
    return merge(success$, error$).pipe(take(1));
  }
}
