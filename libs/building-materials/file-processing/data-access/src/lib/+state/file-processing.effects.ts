import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of, map } from 'rxjs';
import * as FileProcessingActions from './file-processing.actions';
import { FileUploadService } from '../services/file-upload/file-upload.service';

@Injectable()
export class FileProcessingEffects {
  private actions$ = inject(Actions);
  private fileUploadService = inject(FileUploadService);

  uploadFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.uploadFile),
      switchMap(({ file }) => {
        console.log(file);
        return this.fileUploadService.fileUpload(file).pipe(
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
        this.fileUploadService.fileDelete(id).pipe(
          map(() => FileProcessingActions.deleteFileSuccess()),
          catchError((error) =>
            of(FileProcessingActions.deleteFileFailure({ error: error?.message ?? 'Delete failed' }))
          )
        )
      )
    )
  );
}
