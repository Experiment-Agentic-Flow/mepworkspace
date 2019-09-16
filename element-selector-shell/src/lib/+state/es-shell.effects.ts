/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { createEffect } from '@ngrx/effects';
import * as actions from '../+state/es-shell.actions';
import { categories } from '@contentselectorworkspacenew/es/util';
import { UtilsService } from '@contentselectorworkspacenew/es/util';
import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import {
  switchMap,
  map,
  withLatestFrom,
  catchError,
  filter
} from 'rxjs/operators';

@Injectable()
export class ESEffects {
  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.changeFitting,
        actions.changeDiscipline,
        actions.InitiliazeTreeView
      ),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService
          .getManufacturersAndProductLines(store.discipline, [store.fitting])
          .pipe(
            map(manufacturerQueryResult =>
              manufacturerQueryResult.length !== 0
                ? actions.loadManufacturersSuccess({
                    manufacturers: manufacturerQueryResult,
                    noContent: false
                  })
                : actions.loadManufacturersSuccess({
                    manufacturers: manufacturerQueryResult,
                    noContent: true
                  })
            ),
            catchError(err => of(actions.LoadFail({ newError: err })))
          )
      )
    )
  );

  treeViewShowLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        actions.changeFitting,
        actions.changeDiscipline,
        actions.InitiliazeTreeView
      ),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        return actions.showTreeViewLoadingScreen({ showTreeViewLoading: true });
      })
    )
  );

  treeViewHideLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadManufacturersSuccess),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        return actions.showTreeViewLoadingScreen({
          showTreeViewLoading: false
        });
      })
    )
  );

  deleteTreeViewError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadManufacturersSuccess),
      withLatestFrom(this.store$.select(store => store.Errors)),
      map(([action, store]) => {
        return actions.LoadFail({
          newError: undefined
        });
      })
    )
  );

  selectablePropertiesShowLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeProductLine),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        return actions.showSelectablePropertiesLoadingScreen({
          showSelectablePropertiesLoading: true
        });
      })
    )
  );

  selectablePropertiesHideLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadSelectablePropertiesContentSuccess),
      withLatestFrom(this.store$.select(store => store.Filters)),
      map(([action, store]) => {
        return actions.showSelectablePropertiesLoadingScreen({
          showSelectablePropertiesLoading: false
        });
      })
    )
  );

  deleteSelectablePropertyError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.loadSelectablePropertiesContentSuccess),
      withLatestFrom(this.store$.select(store => store.Errors)),
      map(([action, store]) => {
        return actions.LoadFail({
          newError: undefined
        });
      })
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
            map(selectablePropertiesResult =>
              selectablePropertiesResult.components.length !== 0
                ? actions.loadSelectablePropertiesContentSuccess({
                    selectablePropertiesContent:
                      selectablePropertiesResult.selectableItems,
                    components: selectablePropertiesResult.components,
                    noContent: false
                  })
                : actions.loadSelectablePropertiesContentSuccess({
                    selectablePropertiesContent:
                      selectablePropertiesResult.selectableItems,
                    components: selectablePropertiesResult.components,
                    noContent: true
                  })
            ),
            catchError(err => of(actions.LoadFail({ newError: err })))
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
      }),
      catchError(err => of(actions.LoadFail({ newError: err })))
    )
  );

  constructor(
    private actions$: Actions,
    private store$: Store<any>,
    private dataService: DataAccessMsdsService,
    private utilService: UtilsService
  ) {}
}
