import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import * as fromAssemblies from './assemblies.reducer';
import * as AssembliesActions from './assemblies.actions';
import { CostLibraryAssemblyService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { map, switchMap, catchError } from 'rxjs/operators';
import { AssemblyDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { of } from 'rxjs';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';

@Injectable()
export class AssembliesEffects {
  loadAssemblies$ = createEffect(() =>
    this.dataPersistence.fetch(AssembliesActions.loadAssemblies.type, {
      run: action => {
        return this.assemblyService.getAssemblies().pipe(
          map(data => {
            return AssembliesActions.loadAssembliesSuccess({ payload: data });
          })
        );
      },

      onError: (action, error) => {
        console.error('Error', error);
        return AssembliesActions.loadAssembliesFailure({ error });
      }
    })
  );

  loadAssembliesByLibraryId$ = createEffect(() =>
  this.actions$.pipe(
    ofType(AssembliesActions.loadAssembliesByLibraryId),
    switchMap(action => {
      return this.costLibraryService.getCostLibraryAssemblies(action.payload).pipe(
        map((assemblies: AssemblyDto[]) => {
          return AssembliesActions.loadAssembliesByLibraryIdSuccess({ payload: assemblies });
        }),
        catchError(error => {
          return of(AssembliesActions.loadAssembliesByLibraryIdFailure({ error: error }));
        })
      );
    })
  )
);

  addAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.addAssembly),
      switchMap(action => {
        return this.assemblyService.add(action.payload).pipe(
          map((addedAssembly: AssemblyDto) => {
            return AssembliesActions.addAssemblySuccess({ payload: addedAssembly });
          }),
          catchError(error => {
            return of(AssembliesActions.addAssemblyFailure({ error: error }));
          })
        );
      })
    )
  );

  updateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.updateAssembly),
      switchMap(action => {
        return this.assemblyService.update(action.id, action.patch).pipe(
          map((updatedAssembly: AssemblyDto) => {
            return AssembliesActions.updateAssemblySuccess({ payload: updatedAssembly });
          }),
          catchError(error => {
            return of(AssembliesActions.updateAssemblyFailure({ error: error }));
          })
        );
      })
    )
  );

  deleteAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.deleteAssembly),
      switchMap(action => {
        return this.assemblyService.delete(action.payload).pipe(
          map(() => AssembliesActions.deleteAssemblySuccess({ payload: action.payload })),
          catchError(error => {
            return of(AssembliesActions.deleteAssemblyFailure({ error: error }));
          })
        );
      })
    )
  );

  uploadImage$ = createEffect(() =>
  this.actions$.pipe(
    ofType(AssembliesActions.uploadImage), 
    switchMap(action => {
        return this.assemblyService.uploadImage(action.payload).pipe(
          map((imageId: string) => AssembliesActions.uploadImageSuccess({ payload: imageId })),
          catchError(error => {
            return of(AssembliesActions.uploadImageFailure({ error: error }));
          })
        );
      })
    )
  );

  deleteImage$ = createEffect(() =>
  this.actions$.pipe(
    ofType(AssembliesActions.deleteImage), 
    switchMap(action => {
        return this.assemblyService.deleteImage(action.payload).pipe(
          map((isDeleted: boolean) => AssembliesActions.deleteImageSuccess({ payload: isDeleted })),
          catchError(error => {
            return of(AssembliesActions.deleteImageFailure({ error: error }));
          })
        );
      })
    )
  );

  downloadImage$ = createEffect(() =>
  this.actions$.pipe(
    ofType(AssembliesActions.downloadImage), 
    switchMap(action => {
        return this.assemblyService.downloadImage(action.payload).pipe(
          map((imageArray: ArrayBuffer) => AssembliesActions.downloadImageSuccess({ payload: imageArray })),
          catchError(error => {
            return of(AssembliesActions.downloadImageFailure({ error: error }));
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<fromAssemblies.AssembliesPartialState>,
    private assemblyService: CostLibraryAssemblyService,
    private costLibraryService: CostLibraryService
  ) {}
}
