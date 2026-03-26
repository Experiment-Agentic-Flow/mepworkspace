import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of, map, takeUntil } from 'rxjs';
import * as FileProcessingActions from './file-processing.actions';
import { FilesService } from '../services/files/files.service';
import { ManufacturersService } from '../services/manufacturers/manufacturers.service';

@Injectable()
export class FileProcessingEffects {
  private actions$ = inject(Actions);
  private filesService = inject(FilesService);
  private manufacturersService = inject(ManufacturersService);

  uploadFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.uploadFile),
      switchMap(({ file }) => {
        const formData = new FormData();
        formData.append('Attachment', file);
        return this.filesService.fileUpload(formData).pipe(
          takeUntil(this.actions$.pipe(ofType(FileProcessingActions.cancelUpload))),
          map((response) => FileProcessingActions.uploadFileSuccess({ response })),
          catchError((error) =>
            of(FileProcessingActions.uploadFileFailure({ error: error?.message ?? 'Upload failed' }))
          )
        );
      })
    )
  );

  deleteFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.deleteFile),
      switchMap(({ id }) =>
        this.filesService.fileDelete(id).pipe(
          map(() => FileProcessingActions.deleteFileSuccess()),
          catchError((error) =>
            of(FileProcessingActions.deleteFileFailure({ error: error?.message ?? 'Delete failed' }))
          )
        )
      )
    )
  );

  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.loadManufacturers),
      switchMap(({ searchText }) =>
        this.manufacturersService.getManufacturers(searchText).pipe(
          map((response) => FileProcessingActions.loadManufacturersSuccess({ manufacturers: response.items })),
          catchError((error) =>
            of(
              FileProcessingActions.loadManufacturersFailure({
                error: error?.message ?? 'Failed to load manufacturers',
              })
            )
          )
        )
      )
    )
  );

  saveFileMetadata$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.saveFileMetadata),
      switchMap(({ fileId, metadata }) =>
        this.filesService.saveFileMetadata(fileId, metadata).pipe(
          switchMap((response) =>
            of(
              FileProcessingActions.saveFileMetadataSuccess({ response }),
              FileProcessingActions.getFiles()
            )
          ),
          catchError((error) =>
            of(FileProcessingActions.saveFileMetadataFailure({ error: error?.message ?? 'Save file metadata failed' }))
          )
        )
      )
    )
  );

  getFiles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.getFiles),
      switchMap(() =>
        this.filesService.getFiles().pipe(
          map((files) => FileProcessingActions.getFilesSuccess({ files })),
          catchError((error) =>
            of(FileProcessingActions.getFilesFailure({ error: error?.message ?? 'Failed to get files' }))
          )
        )
      )
    )
  );

  getFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.getFile),
      switchMap(({ fileId }) =>
        this.filesService.getFile(fileId).pipe(
          map((file) => FileProcessingActions.getFileSuccess({ file })),
          catchError((error) =>
            of(FileProcessingActions.getFileFailure({ error: error?.message ?? 'Failed to get file' }))
          )
        )
      )
    )
  );
}