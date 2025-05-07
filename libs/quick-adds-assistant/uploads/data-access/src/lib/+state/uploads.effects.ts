import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { QuickAddsAssistantUploadsFacade } from './uploads.facade';
import { Action, Store } from '@ngrx/store';
import { map, withLatestFrom } from 'rxjs/operators';
import * as UploadsActions from './uploads.actions';
import { UPLOADS_FEATURE_KEY, UploadsState, initialState } from './uploads.reducer';
import { UploadsService } from '../services/uploads/uploads.service';

import { StateRestoreService } from '../services/state-restore/state-restore.service';

@Injectable()
export class QuickAddsAssistantUploadsEffects {
  constructor(
    protected actions$: Actions,
    protected uploadsFacade: QuickAddsAssistantUploadsFacade,
    protected store: Store<{ uploads: UploadsState }>,
    protected uploadsService: UploadsService,
    protected stateRestoreService: StateRestoreService
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: UploadsActions.uploadsEffectsInit.type };
  }

  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.uploadsEffectsInit),
      withLatestFrom(this.store.select(UPLOADS_FEATURE_KEY)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, initialState);

        return UploadsActions.updateUploadsState({ restoredState });
      })
    )
  );

  // uploadCSVFile$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(UploadsActions.uploadCSVFile),
  //     switchMap((action) =>
  //       this.uploadsService.uploadCSVFile(action.fileName).pipe(
  //         map(() => UploadsActions.uploadCSVFileSuccess()),
  //         catchError((error) => of(UploadsActions.uploadCSVFileFailure({ errorMessage: error })))
  //       )
  //     )
  //   )
  // );
}
