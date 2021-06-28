import { Injectable } from '@angular/core';
import {catchError, tap} from 'node_modules/rxjs/operators';
import {concat, forkJoin} from 'rxjs';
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
      tap(x => console.log('<Fake> calling service')),
      // debounceTime(2000),
      // mergeMap(this.scaleService.getScalesForTenant(true, null),
      //     this.scaleService.getScalesForTenant(false, null))
      //   switchMap(() => {
      //   const bothScales = concat(
      //
      //
      //   return bothScales.pipe(
      //       map( response => of(SharedSettingsDataAccessActions.loadAllScalesSuccess()))
      //   )
      // })),
      switchMap(() => {
        return forkJoin(
              [
                this.scaleService.getScalesForTenant(true, null)
                  .pipe(
                      map(scales => scales.map(x => {
                        const { id, name, screenLength, drawingLength } = x;
                        return { id, name,  screenLength, drawingLength, category: 'metric'}
                      }))
                  ),
                this.scaleService.getScalesForTenant(false, null)
                  .pipe(
                      map(scales => scales.map(x => {
                        const { id, name, screenLength, drawingLength } = x;
                        return { id, name,  screenLength, drawingLength, category: 'imperial'}
                      }))
                      )
              ]
        ).pipe(
            tap((x) => console.log('both responses concated', x)),
            map((x) => SharedSettingsDataAccessActions.loadAllScalesSuccess({
              scales: [...x[0], ...x[1]]
            }))
        );
      }),
      catchError((error) => {
        console.error('Error', error);
        return of(SharedSettingsDataAccessActions.loadAllScalesFailed())
      })
    )
  );

  constructor(private actions$: Actions, private scaleService: ScalesService) {}
}
