import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dManufacturersFacade } from './manufacturers.facade';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ManufacturersService } from '../services/manufacturers.service';
import * as ManufacturersActions from './manufacturers.actions';

@Injectable()
export class Vendorweb3dManufacturersEffects {
  constructor(
    protected actions$: Actions,
    protected manufacturersFacade: Vendorweb3dManufacturersFacade,
    protected manufacturersService: ManufacturersService
  ) {}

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
