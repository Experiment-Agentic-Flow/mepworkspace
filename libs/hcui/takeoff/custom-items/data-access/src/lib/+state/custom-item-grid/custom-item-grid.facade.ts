import { Injectable } from '@angular/core';
import * as customItemTakeoffActions from '../custom-items-takeoff.actions';
import { Observable } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';

/**
 * Ngrx facade that exposes state that is relevant for the CustomItemGridComponent
 * @remarks
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class CustomItemGridFacade {
  refreshCustomItems$: Observable<void>;

  constructor(private actions$: Actions) {
    this.refreshCustomItems$ = this.actions$.pipe(ofType(customItemTakeoffActions.refreshCustomItems));
  }
}
