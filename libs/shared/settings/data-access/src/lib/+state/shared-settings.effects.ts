import { Injectable } from '@angular/core';
import { catchError } from 'node_modules/rxjs/operators';
import { forkJoin } from 'rxjs';
import { ToastService } from '@hcworkspace/utils-common';
import { of } from 'rxjs/internal/observable/of';
import { map, switchMap } from 'rxjs/operators';
import { ScalesService } from '@hcworkspace/shared/drawings/data-access';
import { UserSettingsService } from '@hcworkspace/application-settings';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { TranslocoService } from '@ngneat/transloco';
import * as SharedSettingsDataAccessActions from './shared-settings.actions';

@Injectable()
export class SharedSettingsEffects {
  loadSharedSettingsDataAccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedSettingsDataAccessActions.loadAllScales),
      switchMap(() => {
        return forkJoin(
          [
            this.scaleService.getScalesForTenant(true, null)
              .pipe(
                map(scales => scales.map(x => {
                  const { id, name, screenLength, drawingLength } = x;
                  return { id, name, screenLength, drawingLength, category: 'Metric' }
                }))
              ),
            this.scaleService.getScalesForTenant(false, null)
              .pipe(
                map(scales => scales.map(x => {
                  const { id, name, screenLength, drawingLength } = x;
                  return { id, name, screenLength, drawingLength, category: 'Imperial' }
                }))
              )
          ]
        ).pipe(
          map((x) => SharedSettingsDataAccessActions.loadAllScalesSuccess({
            scales: [...x[0], ...x[1]]
          })),
          catchError(_ => of(SharedSettingsDataAccessActions.loadAllScalesFailed()))
        );
      })
    )
  );
  loadUserSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedSettingsDataAccessActions.LoadUserSettings),
      switchMap(() => {
        return this.userSettingsService.getUserAppData().pipe(
          map((data: any) => {
            return SharedSettingsDataAccessActions.UserSettingsLoaded({ payload: data.value })
          }),
          catchError((error) => {
            return of(SharedSettingsDataAccessActions.UserSettingsLoadError(error));
          })
        );
      })
    )
  );
  saveUserSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedSettingsDataAccessActions.SaveUserSettings),
      switchMap((action) => {
        return this.userSettingsService.saveUserAppData(action.payload).pipe(
          map((data: any) => {
            this.toastService.success(this.translocoService.translate('canvasSettings.userSettingssavedSuccess'));
            return SharedSettingsDataAccessActions.UserSettingsSaved({ payload: data.value })
          }),
          catchError((error) => {
            return of(SharedSettingsDataAccessActions.UserSettingsSaveError(error));
          })
        );
      })
    )
  );
  constructor(private actions$: Actions, private scaleService: ScalesService,
    private userSettingsService: UserSettingsService, private toastService: ToastService,
    private translocoService: TranslocoService) { }
}