import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import { SettingsService } from '../services/settings.service';
import * as SettingsActions from './settings.actions';

@Injectable()
export class SettingsEffects {
  private readonly actions$ = inject(Actions);
  private readonly settingsService = inject(SettingsService);

  private isConflictError(error: unknown): boolean {
    return (
      typeof error === 'object' && error !== null && 'status' in error && (error as { status?: number }).status === 409
    );
  }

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

  createWorkshop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.createWorkshop),
      mergeMap((action) =>
        this.settingsService.createWorkshop(action.workshop, action.apiMessagesContext).pipe(
          map((workshop) => SettingsActions.createWorkshopSuccess({ workshop })),
          catchError((error) =>
            of(
              SettingsActions.createWorkshopFailure({
                error,
                isConflict: this.isConflictError(error),
              })
            )
          )
        )
      )
    )
  );

  updateWorkshop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.updateWorkshop),
      mergeMap((action) =>
        this.settingsService.updateWorkshop(action.id, action.workshop, action.apiMessagesContext).pipe(
          map((workshop) => SettingsActions.updateWorkshopSuccess({ workshop })),
          catchError((error) =>
            of(
              SettingsActions.updateWorkshopFailure({
                error,
                isConflict: this.isConflictError(error),
              })
            )
          )
        )
      )
    )
  );

  patchWorkshopName$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.patchWorkshopName),
      mergeMap((action) =>
        this.settingsService.patchWorkshopName(action.id, action.name, action.apiMessagesContext).pipe(
          map((workshop) => SettingsActions.patchWorkshopNameSuccess({ workshop })),
          catchError((error) =>
            of(
              SettingsActions.patchWorkshopNameFailure({
                error,
                isConflict: this.isConflictError(error),
              })
            )
          )
        )
      )
    )
  );

  deleteWorkshop$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.deleteWorkshop),
      mergeMap((action) =>
        this.settingsService.deleteWorkshop(action.id, action.apiMessagesContext).pipe(
          map(() => SettingsActions.deleteWorkshopSuccess({ id: action.id })),
          catchError((error) => of(SettingsActions.deleteWorkshopFailure({ error })))
        )
      )
    )
  );
}
