import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { createEffect } from '@ngrx/effects';
import * as actions from '../+state/es-shell.actions';
import { switchMap, map, withLatestFrom } from 'rxjs/operators';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import { UtilsService } from '@contentselectorworkspacenew/es/util';

import { Store } from '@ngrx/store';
import { categories } from '@contentselectorworkspacenew/es/util';

@Injectable()
export class ESEffects {
  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeFitting, actions.changeDiscipline),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService
          .getManufacturersQueryResult(store.discipline, store.fitting)
          .pipe(
            map(manufacturerQueryResult =>
              actions.loadManufacturersSuccess({
                manufacturers: this.dataService.mapFilterItems(
                  manufacturerQueryResult
                )
              })
            )
          )
      )
    )
  );

  loadPls$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeFitting, actions.changeDiscipline),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService
          .getProductLinesQueryResult(store.discipline, store.fitting)
          .pipe(
            map(productLinesQueryResult =>
              actions.loadProductLinesSuccess({
                productLines: this.dataService.mapProductLines(
                  productLinesQueryResult
                )
              })
            )
          )
      )
    )
  );

  loadSelectablePropertiesContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeProductLine),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.utilService
          .getSelectableProperties(store.fitting, store.selectedProductLine)
          .pipe(
            map(selectableProperties =>
              actions.loadSelectablePropertiesContentSuccess({
                selectablePropertiesContent: selectableProperties
              })
            )
          )
      )
    )
  );

  loadSelectablePropertiesHeader$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeFitting),
      map(action => {
        return actions.loadSelectablePropertiesHeaderSuccess({
          selectablePropertiesHeader: categories.get(action.newFitting)
        });
      })
    )
  );

  constructor(
    private actions$: Actions,
    private store$: Store<any>,
    private dataService: DataAccessMsdsService,
    private utilService: UtilsService
  ) {}
}
