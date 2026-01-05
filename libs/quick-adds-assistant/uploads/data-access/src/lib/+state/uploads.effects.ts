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
import { PaginatedFileUploads, PaginatedResultUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';

const mockUploadsResponse = {
  items: [],
  itemCount: 0,
  totalPages: 1,
  totalItems: 0,
  pageNumber: 1,
  pageSize: 15,
} as PaginatedFileUploads;

const mockResultUploadsResponse = {
  items: [],
  itemCount: 0,
  totalPages: 1,
  totalItems: 0,
  pageNumber: 1,
  pageSize: 15,
} as PaginatedResultUploads;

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

  uploadFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.uploadFile),
      switchMap((action) =>
        this.uploadsService.uploadFile(action.file.name).pipe(
          switchMap((response) =>
            from(this.uploadsService.uploadFileToBlob(action.file, response.uploadUrl)).pipe(
              switchMap(() => [UploadsActions.uploadFileSuccess(), UploadsActions.reloadFileUploadsGrid()]),
              catchError((error) => of(UploadsActions.uploadFileFailure({ errorMessage: error.message })))
            )
          ),
          catchError((error) => of(UploadsActions.uploadFileFailure({ errorMessage: error.message })))
        )
      )
    )
  );

  uploadResult$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.uploadResult),
      switchMap((action) =>
        this.uploadsService
          .uploadResult(
            action.files.map((file) => file.name),
            action.isTrainingData
          )
          .pipe(
            switchMap((response) =>
              from(this.uploadsService.uploadMultipleFilesToBlob(action.files, response.uploadUrls)).pipe(
                switchMap(() => [UploadsActions.uploadResultSuccess(), UploadsActions.reloadResultUploadsGrid()]),
                catchError((error) => of(UploadsActions.uploadResultFailure({ errorMessage: error.message })))
              )
            ),
            catchError((error) => of(UploadsActions.uploadResultFailure({ errorMessage: error.message })))
          )
      )
    )
  );

  loadFileUploads$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.loadFileUploads),
      concatMap((action) => {
        return this.uploadsService.getFileUploads(action.pageSize, action.pageNumber).pipe(
          map((response) => {
            if (response.status === 204) {
              return UploadsActions.loadFileUploadsSuccess({ uploads: mockUploadsResponse });
            }
            return UploadsActions.loadFileUploadsSuccess({
              uploads: response.body,
            });
          }),
          catchError((error) => {
            return of(
              UploadsActions.loadFileUploadsFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  loadResultUploads$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.loadResultUploads),
      concatMap((action) => {
        return this.uploadsService.getResultUploads(action.pageSize, action.pageNumber).pipe(
          map((response) => {
            if (response.status === 204) {
              return UploadsActions.loadResultUploadsSuccess({ uploads: mockResultUploadsResponse });
            }
            return UploadsActions.loadResultUploadsSuccess({
              uploads: response.body,
            });
          }),
          catchError((error) => {
            return of(
              UploadsActions.loadResultUploadsFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  pauseFileUpload$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.pauseFileUpload),
      concatMap((action) => {
        return this.uploadsService.pauseFileUpload(action.fileUploadId).pipe(
          map(() => {
            return UploadsActions.pauseFileUploadSuccess();
          }),
          catchError((error) => {
            return of(
              UploadsActions.pauseFileUploadFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  resumeFileUpload$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.resumeFileUpload),
      concatMap((action) => {
        return this.uploadsService.resumeFileUpload(action.fileUploadId).pipe(
          map(() => {
            return UploadsActions.resumeFileUploadSuccess();
          }),
          catchError((error) => {
            return of(
              UploadsActions.resumeFileUploadFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  cancelFileUpload$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.cancelFileUpload),
      concatMap((action) => {
        return this.uploadsService.cancelFileUpload(action.fileUploadId).pipe(
          map(() => {
            return UploadsActions.cancelFileUploadSuccess();
          }),
          catchError((error) => {
            return of(
              UploadsActions.cancelFileUploadFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  cancelResultUpload$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.cancelResultUpload),
      concatMap((action) => {
        return this.uploadsService.cancelResultUpload(action.resultUploadId).pipe(
          map(() => {
            return UploadsActions.cancelResultUploadSuccess();
          }),
          catchError((error) => {
            return of(
              UploadsActions.cancelResultUploadFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  generateAnalyticsReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.generateAnalyticsReport),
      concatMap((action) => {
        return this.uploadsService.generateAnalyticsReport(action.resultUploadIds).pipe(
          map((response) => {
            return UploadsActions.generateAnalyticsReportSuccess({ downloadUrl: response.downloadUrl });
          }),
          catchError((error) => {
            return of(
              UploadsActions.generateAnalyticsReportFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  deleteFromTrainingData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.deleteFromTrainingData),
      concatMap((action) => {
        return this.uploadsService.deleteFromTrainingData(action.reportId).pipe(
          switchMap(() => [UploadsActions.deleteFromTrainingDataSuccess(), UploadsActions.reloadResultUploadsGrid()]),
          catchError((error) => {
            return of(
              UploadsActions.deleteFromTrainingDataFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );
}
