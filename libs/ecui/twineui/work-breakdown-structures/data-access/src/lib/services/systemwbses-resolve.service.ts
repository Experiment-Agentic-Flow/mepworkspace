import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { switchMapTo, filter, switchMap, take } from 'rxjs/operators';
import { throwError, merge } from 'rxjs';
//TODO: Import should start with @twineworkspace/
import { SystemwbsesFacade } from 'libs/ecui/twineui/cost-library/data-access/src/lib/+state/systemwbses/systemwbses.facade';
import { SystemwbsesActionTypes } from 'libs/ecui/twineui/cost-library/data-access/src/lib/+state/systemwbses/systemwbses.actions';

@Injectable({
  providedIn: 'root'
})
export class SystemWbsesResolverService implements Resolve<any>  {

  constructor(private systemwbsesFacade: SystemwbsesFacade, private actions$: Actions) { }

  resolve() {
    this.systemwbsesFacade.loadAllSystemWbses();

    const success$ = this.actions$.pipe(
      ofType(SystemwbsesActionTypes.SystemwbsesLoaded),
      switchMapTo(this.systemwbsesFacade.isSystemWbsesLoaded$),
      filter(loaded => loaded === true),
    );

    const error$ = this.actions$.pipe(ofType(SystemwbsesActionTypes.SystemwbsesLoadError), switchMap((error) => throwError(error)));
    return merge(success$, error$).pipe(take(1));
  }
}

