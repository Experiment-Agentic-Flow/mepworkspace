import { Injectable } from '@angular/core';
import {catchError, tap} from 'node_modules/rxjs/operators';
import {of} from 'rxjs/internal/observable/of';
import {debounceTime, switchMap} from 'rxjs/operators';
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
      debounceTime(3000),
      switchMap(() => of(SharedSettingsDataAccessActions.loadAllScalesSuccess())),
      catchError((error) => {
        console.error('Error', error);
        return of(SharedSettingsDataAccessActions.loadAllScalesFailed())
      })
    )
  );

  constructor(private actions$: Actions, private stateService: SharedSettingsFacade) {}
}
