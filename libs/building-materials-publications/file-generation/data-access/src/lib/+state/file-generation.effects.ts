import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of, map } from 'rxjs';
import { tap } from 'rxjs/operators';
import * as FileGenerationActions from './file-generation.actions';
import * as FileGenerationFeature from './file-generation.reducer';
import { FileGenerationService } from '../services/file-generation/file-generation.service';
import { saveAs } from 'file-saver';

@Injectable()
export class FileGenerationEffects {
  private actions$ = inject(Actions);
  private fileGenerationService = inject(FileGenerationService);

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

  createExport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileGenerationActions.createExport),
      switchMap(({ exportData }) =>
        this.fileGenerationService.createExport(exportData).pipe(
          map((response) => FileGenerationActions.createExportSuccess({ response })),
          catchError((error) =>
            of(FileGenerationActions.createExportFailure({ error: error?.message ?? 'Create export failed' }))
          )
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
}
