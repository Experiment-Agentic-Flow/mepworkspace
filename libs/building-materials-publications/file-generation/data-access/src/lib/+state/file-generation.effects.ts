import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of, map } from 'rxjs';
import * as FileGenerationActions from './file-generation.actions';
import * as FileGenerationFeature from './file-generation.reducer';
import { FileGenerationService } from '../services/file-generation/file-generation.service';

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
      switchMap(() =>
        this.fileGenerationService.getManufacturers().pipe(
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
}
