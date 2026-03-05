import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of } from 'rxjs';
import * as FileGenerationActions from './file-generation.actions';
import * as FileGenerationFeature from './file-generation.reducer';

@Injectable()
export class FileGenerationEffects {
  private actions$ = inject(Actions);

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
}
