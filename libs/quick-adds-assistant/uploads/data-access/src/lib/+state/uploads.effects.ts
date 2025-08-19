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
import { PaginatedUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';

const mockUploadsResponse = {
  items: [],
  itemCount: 0,
  totalPages: 1,
  totalItems: 0,
  pageNumber: 1,
  pageSize: 15,
} as PaginatedUploads;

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
              switchMap(() => [UploadsActions.uploadCSVFileSuccess(), UploadsActions.reloadUploads()]),
              catchError((error) => of(UploadsActions.uploadCSVFileFailure({ errorMessage: error.message })))
            )
          ),
          catchError((error) => of(UploadsActions.uploadCSVFileFailure({ errorMessage: error.message })))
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
            if (response.status === 204) {
              return UploadsActions.loadUploadsSuccess({ uploads: mockUploadsResponse });
            }
            return UploadsActions.loadUploadsSuccess({
              uploads: response.body,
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

  pause$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.pause),
      concatMap((action) => {
        return this.uploadsService.pause(action.fileUploadId).pipe(
          map(() => {
            return UploadsActions.pauseSuccess();
          }),
          catchError((error) => {
            return of(
              UploadsActions.pauseFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  resume$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.resume),
      concatMap((action) => {
        return this.uploadsService.resume(action.fileUploadId).pipe(
          map(() => {
            return UploadsActions.resumeSuccess();
          }),
          catchError((error) => {
            return of(
              UploadsActions.resumeFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  cancel$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.cancel),
      concatMap((action) => {
        return this.uploadsService.cancel(action.fileUploadId).pipe(
          map(() => {
            return UploadsActions.cancelSuccess();
          }),
          catchError((error) => {
            return of(
              UploadsActions.cancelFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );
}
