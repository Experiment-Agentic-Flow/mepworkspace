import { switchMap } from 'rxjs/operators';
import { map } from 'rxjs/operators';
import { CustomItemDataSourceBuilderService } from '../services/custom-item-datasource-builder.service';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import * as TakeoffCustomItemsActions from './custom-items.actions';

@Injectable()
export class TakeoffCustomItemsEffects {
  constructor(
    private readonly actions$: Actions,
    private customItemDataSourceBuilderService: CustomItemDataSourceBuilderService
  ) {}

  getDataSourceConfiguration$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffCustomItemsActions.getDataSourceConfiguration),
      switchMap((action) =>
        this.customItemDataSourceBuilderService
          .getDataSourceConfiguration(action.dataSource, action.requestOptions)
          .pipe(
            map((item) => {
              return TakeoffCustomItemsActions.getDataSourceConfigurationSuccess({ dataSource: item });
            })
          )
      )
    )
  );


}
