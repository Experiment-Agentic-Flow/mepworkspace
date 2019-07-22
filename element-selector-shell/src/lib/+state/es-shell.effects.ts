import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { createEffect } from '@ngrx/effects';
import * as actions from '../+state/es-shell.actions';
import { switchMap, map, take } from 'rxjs/operators';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';

@Injectable()
export class ESEffects {
  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.changeFitting
        //actions.changeDiscipline
        //  actions.initialLoad
      ),
      map(action => ({
        discipline: action['newDiscipline'],
        fitting: action['newFitting']
      })),
      switchMap(data =>
        this.dataService.getManufacturers(data.discipline, data.fitting).pipe(
          map(manufacturers =>
            actions.loadManufacturersSuccess({
              manufacturers: manufacturers
            })
          ),
          take(1)
        )
      )
    )
  );

  loadPls$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.changeFitting,
        actions.changeDiscipline
        //  actions.initialLoad
      ),
      map(action => ({
        discipline: action['newDiscipline'],
        fitting: action['newFitting']
      })),
      switchMap(data =>
        this.dataService.getProductLines(data.discipline, data.fitting).pipe(
          map(productLines =>
            actions.loadProductLinesSuccess({
              productLines: productLines
            })
          ),
          take(1)
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private dataService: DataAccessMsdsService
  ) {}
}
