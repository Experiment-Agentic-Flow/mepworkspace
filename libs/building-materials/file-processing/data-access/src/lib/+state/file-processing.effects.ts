import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of, map, takeUntil } from 'rxjs';
import * as FileProcessingActions from './file-processing.actions';
import { FileUploadService } from '../services/file-upload/file-upload.service';
import { FileProcessingJobService } from '../services/file-processing-job/file-processing-job.service';

@Injectable()
export class FileProcessingEffects {
  private actions$ = inject(Actions);
  private fileUploadService = inject(FileUploadService);
  private fileProcessingJobService = inject(FileProcessingJobService);

  uploadFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.uploadFile),
      switchMap(({ file, metadata }) => {
        const formData = new FormData();
        formData.append('Attachment', file);
        formData.append('ManufacturerId', metadata.manufacturerId);
        if (metadata.priceEffectiveAt) {
          formData.append('PriceEffectiveAt', metadata.priceEffectiveAt);
        }
        if (metadata.currency) {
          formData.append('Currency', metadata.currency);
        }
        metadata.countries.forEach((c) => formData.append('Countries', c));

        return this.fileUploadService.fileUpload(formData).pipe(
          takeUntil(this.actions$.pipe(ofType(FileProcessingActions.cancelUpload))),
          map((response) => FileProcessingActions.uploadFileSuccess({ response })),
          catchError((error) => {
            let errorMessage = 'Upload failed';
            if (error.status === 409) {
              errorMessage = 'Failed to upload the file. \nFile already exist.';
            }
            return of(FileProcessingActions.uploadFileFailure({ error: errorMessage }));
          })
        );
      })
    )
  );

  deleteFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.deleteFile),
      switchMap(({ id }) =>
        this.fileUploadService.fileDelete(id).pipe(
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
        this.fileUploadService.getManufacturers(searchText).pipe(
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
        this.fileUploadService.saveFileMetadata(fileId, metadata).pipe(
          map((response) => FileProcessingActions.saveFileMetadataSuccess({ response })),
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
        this.fileProcessingJobService.getFiles().pipe(
          map((files) => FileProcessingActions.getFilesSuccess({ files })),
          catchError((error) =>
            of(FileProcessingActions.getFilesFailure({ error: error?.message ?? 'Failed to get files' }))
          )
        )
      )
    )
  );
}
