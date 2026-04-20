import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import { SettingsService } from '../services/settings.service';
import * as SettingsActions from './settings.actions';

@Injectable()
export class SettingsEffects {
  private readonly actions$ = inject(Actions);
  private readonly settingsService = inject(SettingsService);

  getWorkshops$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.getWorkshops),
      mergeMap((action) =>
        this.settingsService.getWorkshops(action.apiMessagesContext).pipe(
          map((response) =>
            SettingsActions.getWorkshopsSuccess({
              workshops: response ?? [],
            })
          ),
          catchError((error) => of(SettingsActions.getWorkshopsFailure({ error })))
        )
      )
    )
  );
}
