import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dManufacturersFacade } from './manufacturers.facade';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { ManufacturersService } from '../services/manufacturers.service';
import * as ManufacturersActions from './manufacturers.actions';
import { Action, Store } from '@ngrx/store';
import { initialState, ManufacturersState } from './manufacturers.reducer';
import { selectManufacturersState } from './manufacturers.selectors';
import { StateRestoreService } from '@hcworkspace/vendorweb3d/shared/data-access';

@Injectable()
export class Vendorweb3dManufacturersEffects {
  constructor(
    protected actions$: Actions,
    protected manufacturersFacade: Vendorweb3dManufacturersFacade,
    protected manufacturersService: ManufacturersService,
    protected stateRestoreService: StateRestoreService,
    private readonly store: Store<{ manufacturers: ManufacturersState }>
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: ManufacturersActions.manufecturersEffectsInit.type };
  }

  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManufacturersActions.manufecturersEffectsInit),
      withLatestFrom(this.store.select(selectManufacturersState)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);

        return ManufacturersActions.updateManufecturersState({ restoredState });
      })
    )
  );

  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ManufacturersActions.loadManufacturers),
      switchMap(({ pageNum, pageSize, apiVer }) =>
        this.manufacturersService.getManufacturers(pageNum, pageSize, apiVer).pipe(
          map((manufacturersData) => ManufacturersActions.loadManufacturersSuccess({ manufacturersData })),
          catchError((error) => of(ManufacturersActions.loadManufacturersFailure({ errorMessage: error })))
        )
      )
    )
  );
}
