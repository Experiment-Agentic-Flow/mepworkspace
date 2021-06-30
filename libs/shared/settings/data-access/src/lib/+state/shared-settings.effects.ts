import { Injectable } from '@angular/core';
import {catchError, tap} from 'node_modules/rxjs/operators';
import {concat, forkJoin, throwError} from 'rxjs';
import {of} from 'rxjs/internal/observable/of';
import {debounceTime, map, pluck, switchMap} from 'rxjs/operators';
import { ScalesService } from '@hcworkspace/shared/drawings/data-access';
import { SharedSettingsFacade } from './shared-settings.facade';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromSharedSettingsDataAccess from './shared-settings.reducer';
import * as SharedSettingsDataAccessActions from './shared-settings.actions';
import { StateService } from '../application-services/state.service';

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
                        return { id, name,  screenLength, drawingLength, category: 'Metric'}
                      }))
                  ),
                this.scaleService.getScalesForTenant(false, null)
                  .pipe(
                      map(scales => scales.map(x => {
                        const { id, name, screenLength, drawingLength } = x;
                        return { id, name,  screenLength, drawingLength, category: 'Imperial'}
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

  constructor(private actions$: Actions, private scaleService: ScalesService) {}
}
