import { Injectable } from '@angular/core';
import { Actions, ofType, act } from '@ngrx/effects';
import { createEffect } from '@ngrx/effects';
import * as actions from '../+state/es-shell.actions';
import { switchMap, map, withLatestFrom } from 'rxjs/operators';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import { UtilsService } from '../utils/utils-service';
import { FiltersState } from './es-shell.reducer';
import { Store } from '@ngrx/store';
import { categories } from '@contentselectorworkspacenew/es/util';

@Injectable()
export class ESEffects {
  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeFitting, actions.changeDiscipline),
      map(action => ({
        discipline: action['newDiscipline'],
        fitting: action['newFitting']
      })),
      switchMap(data =>
        this.dataService
          .getManufacturers(data.discipline, data.fitting)
          .then(manufacturers =>
            actions.loadManufacturersSuccess({
              manufacturers: manufacturers
            })
          )
      )
    )
  );

  loadPls$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeFitting, actions.changeDiscipline),
      map(action => ({
        discipline: action['newDiscipline'],
        fitting: action['newFitting']
      })),
      switchMap(data =>
        this.dataService
          .getProductLines(data.discipline, data.fitting)
          .then(productLines =>
            actions.loadProductLinesSuccess({
              productLines: productLines
            })
          )
      )
    )
  );

  loadSelectablePropertiesContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeProductLine),
      withLatestFrom(this.store$),
      switchMap(([action, store]) =>
        this.utilService
          .getSelectableProperties(
            (store as any).Filters.fitting,
            (store as any).Filters.selectedProductLine
          )
          .then(selectableProperties =>
            actions.loadSelectablePropertiesContentSuccess({
              selectablePropertiesContent: selectableProperties
            })
          )
      )
    )
  );

  loadSelectablePropertiesHeader$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeFitting),
      map(action => action['newFitting']),
      switchMap(fitting => {
        return [
          actions.loadSelectablePropertiesHeaderSuccess({
            selectablePropertiesHeader: categories['Bend']
          })
        ];
      })
    )
  );

  constructor(
    private actions$: Actions,
    private store$: Store<FiltersState>,
    private dataService: DataAccessMsdsService,
    private utilService: UtilsService
  ) {}
}
