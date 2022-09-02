import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { take, switchMapTo, filter, switchMap } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { throwError, merge } from 'rxjs';
import { PicklistsFacade, PicklistsActionTypes } from '@hcworkspace/hcui/legacy/picklist/data-access';
@Injectable({
  providedIn: 'root',
})
export class SystemSetupEstimateResolver implements Resolve<any> {
  constructor(private picklistfacade: PicklistsFacade, private actions$: Actions) {}

  resolve() {
    //devnote: our resolver here is holding off the rendering of the systemhostlist component unitl this is loaded

    //note loaded$ will always have a value so need to verify it is true first
    //requires setting loaded to false before checking if it's true because it could be true
    //to start with and load did not actually occur

    this.picklistfacade.loadAll();

    //this simple return wasn't quite cutting it..didnt' guarantee loaded = true, race condition possible where it's not
    //really loaded
    //return this.picklistfacade.loaded$.pipe(take(1));

    const success$ = this.actions$.pipe(
      ofType(PicklistsActionTypes.PicklistsLoaded),
      switchMapTo(this.picklistfacade.loaded$),
      filter((loaded) => loaded === true)
    );

    const error$ = this.actions$.pipe(
      ofType(PicklistsActionTypes.PicklistsLoadError),
      switchMap((error) => throwError(error))
    );
    return merge(success$, error$).pipe(take(1));
  }
}
