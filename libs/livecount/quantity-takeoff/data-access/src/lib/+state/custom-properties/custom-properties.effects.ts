import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, map, switchMap } from 'rxjs/operators';
import * as CustomPropertiesActions from './custom-properties.actions';
import { CustomPropertiesService } from '../../services/custom-properties.service';

@Injectable()
export class CustomPropertiesEffects {
  private readonly actions$ = inject(Actions);
  private readonly customPropertiesService = inject(CustomPropertiesService);

  loadCustomProperties$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomPropertiesActions.loadCustomProperties),
      switchMap(() =>
        this.customPropertiesService.loadCustomProperties().pipe(
          map(({ customProperties, isStorageCreated }) =>
            CustomPropertiesActions.loadCustomPropertiesSuccess({ customProperties, isStorageCreated })
          ),
          catchError((error) => of(CustomPropertiesActions.loadCustomPropertiesFailure({ error })))
        )
      )
    )
  );

  saveCustomProperties$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomPropertiesActions.saveCustomProperties),
      concatMap(({ customProperties, isStorageCreated }) =>
        this.customPropertiesService.saveCustomProperties(customProperties, isStorageCreated).pipe(
          map((savedProperties) =>
            CustomPropertiesActions.saveCustomPropertiesSuccess({ customProperties: savedProperties })
          ),
          catchError((error) => of(CustomPropertiesActions.saveCustomPropertiesFailure({ error })))
        )
      )
    )
  );
}
