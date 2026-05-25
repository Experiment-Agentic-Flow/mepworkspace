import { Injectable, inject } from '@angular/core';
import { ExportFileStatus } from '@hcworkspace/building-materials-publications/file-generation/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { saveAs } from 'file-saver';
import { EMPTY, catchError, concatMap, map, mergeMap, of, switchMap, takeUntil, tap, timer, from } from 'rxjs';
import { FileGenerationService } from '../services/file-generation/file-generation.service';
import * as FileGenerationActions from './file-generation.actions';

@Injectable()
export class FileGenerationEffects {
  private actions$ = inject(Actions);
  private fileGenerationService = inject(FileGenerationService);

  private readonly STATUS_POLLING_INTERVAL_MS = 20000;

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.fileGenerationInit),
      switchMap(() => of(FileGenerationActions.loadFileGenerationSuccess({ fileGeneration: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(FileGenerationActions.loadFileGenerationFailure({ error }));
      })
    )
  );

  loadExports$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.loadExports),
      switchMap(() =>
        this.fileGenerationService.getExports().pipe(
          map((exports) => FileGenerationActions.loadExportsSuccess({ exports })),
          catchError((error) =>
            of(
              FileGenerationActions.loadExportsFailure({
                error: error?.message ?? 'Failed to load exports',
              })
            )
          )
        )
      )
    )
  );

  loadExport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.loadExport),
      mergeMap(({ exportId }) =>
        this.fileGenerationService.getExport(exportId).pipe(
          map((exportData) => FileGenerationActions.loadExportSuccess({ export: exportData })),
          catchError((error) =>
            of(
              FileGenerationActions.loadExportFailure({
                error: error?.message ?? 'Failed to load export',
              })
            )
          )
        )
      )
    )
  );

  createExport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.createExport),
      switchMap(({ exportData }) =>
        this.fileGenerationService.createExport(exportData).pipe(
          map((response) => FileGenerationActions.createExportSuccess({ response })),
          catchError((errorResponse) => {
            return of(
              FileGenerationActions.createExportFailure({
                error: {
                  errorMessage: errorResponse?.error?.title ?? 'Failed to create export',
                  formFieldsErrors: errorResponse?.error?.errors,
                },
              })
            );
          })
        )
      )
    )
  );

  deleteExport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.deleteExport),
      switchMap(({ exportId }) =>
        this.fileGenerationService.deleteExport(exportId).pipe(
          map(() => FileGenerationActions.deleteExportSuccess({ exportId })),
          catchError((error) =>
            of(FileGenerationActions.deleteExportFailure({ error: error?.message ?? 'Delete failed' }))
          )
        )
      )
    )
  );

  downloadFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.downloadFile),
      switchMap(({ exportId, fileName }) =>
        this.fileGenerationService.getFileStream(exportId).pipe(
          tap((fileBlob: Blob) => {
            if (fileBlob.type === 'application/pdf') {
              saveAs(fileBlob, fileName);
            } else {
              throw new Error(`Unexpected file type: ${fileBlob.type}`);
            }
          }),
          map(() => FileGenerationActions.downloadFileSuccess()),
          catchError((error) =>
            of(FileGenerationActions.downloadFileFailure({ error: error?.message ?? 'Download file failed' }))
          )
        )
      )
    )
  );

  mergeExport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.mergeExport),
      switchMap(({ exportId }) =>
        this.fileGenerationService.mergeExport(exportId).pipe(
          concatMap((mergeResponse) =>
            this.fileGenerationService
              .getExport(mergeResponse.id)
              .pipe(map((exportData) => ({ mergeResponse, exportData })))
          ),
          switchMap(({ mergeResponse, exportData }) =>
            of(
              FileGenerationActions.mergeExportSuccess({ response: mergeResponse }),
              FileGenerationActions.loadExportSuccess({ export: exportData })
            )
          ),
          catchError((error) =>
            of(FileGenerationActions.mergeExportFailure({ error: error?.message ?? 'Merge export failed' }))
          )
        )
      )
    )
  );

  loadPublicationTypes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.loadPublicationTypes),
      switchMap(() =>
        this.fileGenerationService.getPublicationTypes().pipe(
          map((publicationTypes) => FileGenerationActions.loadPublicationTypesSuccess({ publicationTypes })),
          catchError((error) =>
            of(
              FileGenerationActions.loadPublicationTypesFailure({
                error: error?.message ?? 'Failed to load publication types',
              })
            )
          )
        )
      )
    )
  );

  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.loadManufacturers),
      switchMap(({ publicationKey }) =>
        this.fileGenerationService.getManufacturers(publicationKey).pipe(
          map((manufacturers) => FileGenerationActions.loadManufacturersSuccess({ manufacturers })),
          catchError((error) =>
            of(
              FileGenerationActions.loadManufacturersFailure({
                error: error?.message ?? 'Failed to load manufacturers',
              })
            )
          )
        )
      )
    )
  );

  loadFormats$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.loadFormats),
      switchMap(() =>
        this.fileGenerationService.getFormats().pipe(
          map((formats) => FileGenerationActions.loadFormatsSuccess({ formats })),
          catchError((error) =>
            of(
              FileGenerationActions.loadFormatsFailure({
                error: error?.message ?? 'Failed to load formats',
              })
            )
          )
        )
      )
    )
  );

  loadFieldSets$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.loadFieldSets),
      switchMap(() =>
        this.fileGenerationService.getFieldSets().pipe(
          map((fieldSets) => FileGenerationActions.loadFieldSetsSuccess({ fieldSets })),
          catchError((error) =>
            of(
              FileGenerationActions.loadFieldSetsFailure({
                error: error?.message ?? 'Failed to load field sets',
              })
            )
          )
        )
      )
    )
  );

  pollExportStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.loadExportsSuccess, FileGenerationActions.loadExportSuccess),
      mergeMap((action) => {
        const exports = 'exports' in action ? action.exports : [action.export];
        const inProgressIds = exports
          .filter((e) =>
            [ExportFileStatus.InProgress, ExportFileStatus.MergeInProgress].includes(e.status as ExportFileStatus)
          )
          .map((e) => e.id);

        if (inProgressIds.length === 0) {
          return EMPTY;
        }

        return from(inProgressIds).pipe(
          mergeMap((id) =>
            timer(this.STATUS_POLLING_INTERVAL_MS).pipe(
              takeUntil(this.actions$.pipe(ofType(FileGenerationActions.stopExportPolling))),
              map(() => FileGenerationActions.loadExport({ exportId: id }))
            )
          )
        );
      })
    )
  );
}
