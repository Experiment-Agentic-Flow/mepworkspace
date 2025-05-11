import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { QuickAddsAssistantUploadsFacade } from './uploads.facade';
import { Action, Store } from '@ngrx/store';
import { catchError, concatMap, map, switchMap, withLatestFrom } from 'rxjs/operators';
import * as UploadsActions from './uploads.actions';
import { UPLOADS_FEATURE_KEY, UploadsState, initialState } from './uploads.reducer';
import { UploadsService } from '../services/uploads/uploads.service';
import { StateRestoreService } from '../services/state-restore/state-restore.service';
import { from, of } from 'rxjs';
import { DEFAULT_RECORD_COUNT, FIRST_PAGE_NUMBER } from '@hcworkspace/quick-adds-assistant/uploads/model';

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

  uploadCSVFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.uploadCSVFile),
      switchMap((action) =>
        this.uploadsService.uploadCSVFile(action.file.name).pipe(
          switchMap((response) =>
            from(this.uploadsService.uploadFileToBlob(action.file, response.uploadUrl)).pipe(
              switchMap(() => [
                UploadsActions.uploadCSVFileSuccess(),
                UploadsActions.loadUploads({
                  pageSize: DEFAULT_RECORD_COUNT,
                  pageNumber: FIRST_PAGE_NUMBER,
                }),
              ]),
              catchError((error) => of(UploadsActions.uploadCSVFileFailure({ errorMessage: error.message || error })))
            )
          ),
          catchError((error) => of(UploadsActions.uploadCSVFileFailure({ errorMessage: error.message || error })))
        )
      )
    )
  );

  loadUploads$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.loadUploads),
      concatMap((action) => {
        return this.uploadsService.getUploads(action.pageSize, action.pageNumber).pipe(
          map((response) => {
            return UploadsActions.loadUploadsSuccess({
              uploads: response,
            });
          }),
          catchError((error) => {
            return of(
              UploadsActions.loadUploadsFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );
}
