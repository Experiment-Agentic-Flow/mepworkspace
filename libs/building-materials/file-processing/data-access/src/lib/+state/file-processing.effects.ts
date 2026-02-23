import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of } from 'rxjs';
import * as FileProcessingActions from './file-processing.actions';
import * as FileProcessingFeature from './file-processing.reducer';

@Injectable()
export class FileProcessingEffects {
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.fileProcessingInit),
      switchMap(() => of(FileProcessingActions.loadFileProcessingSuccess({ fileProcessing: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(FileProcessingActions.loadFileProcessingFailure({ error }));
      })
    )
  );
}
