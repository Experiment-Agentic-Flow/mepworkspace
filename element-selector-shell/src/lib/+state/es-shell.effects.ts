import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { createEffect } from '@ngrx/effects';
import { Store } from '@ngrx/store';

import * as actions from '../+state/es-shell.actions';
import { switchMap, map, withLatestFrom } from 'rxjs/operators';

import { DataAccessMsdsService } from '@contentselectorworkspacenew/shared/data-access-msds';
import { UtilsService } from '@contentselectorworkspacenew/es/util';
import { categories } from '@contentselectorworkspacenew/es/util';

@Injectable()
export class ESEffects {
  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(actions.changeFitting, actions.changeDiscipline, actions.InitiliazeTreeView),
      withLatestFrom(this.store$.select(store => store.Filters)),
      switchMap(([action, store]) =>
        this.dataService
          .getManufacturersAndProductLines(store.discipline, store.fitting)
          .pipe(
            map(manufacturerQueryResult =>
              actions.loadManufacturersSuccess({
                manufacturers: manufacturerQueryResult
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
            map(selectablePropertiesResult =>
              actions.loadSelectablePropertiesContentSuccess({
                selectablePropertiesContent:
                  selectablePropertiesResult.selectableItems,
                components: selectablePropertiesResult.components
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
  ) { }
}
