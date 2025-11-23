import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { MaterialsGptUploadsFacade } from './uploads.facade';
import { Action, Store } from '@ngrx/store';
import {
  catchError,
  concatMap,
  map,
  mergeMap,
  switchMap,
  tap,
  toArray,
  withLatestFrom,
  expand,
  reduce,
} from 'rxjs/operators';
import * as UploadsActions from './uploads.actions';
import { UPLOADS_FEATURE_KEY, UploadsState, initialState } from './uploads.reducer';
import { UploadsService } from '../services/uploads/uploads.service';
import { StateRestoreService } from '../services/state-restore/state-restore.service';
import { from, Observable, of } from 'rxjs';
import { CatalogSupplier, Paginated, UploadFile } from '@hcworkspace/materials-gpt/feedme/model';

const mockUploadsResponse = {
  items: [],
  itemCount: 0,
  totalPages: 1,
  totalItems: 0,
  pageNumber: 1,
  pageSize: 15,
} as Paginated<UploadFile>;

@Injectable()
export class MaterialsGptUploadsEffects {
  constructor(
    protected actions$: Actions,
    protected uploadsFacade: MaterialsGptUploadsFacade,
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

  uploadFiles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.uploadFiles),
      mergeMap(({ files, documentType, catalogSupplierId }) =>
        from(files).pipe(
          concatMap((file) => {
            const formData = new FormData();
            formData.append('FileName', file.name);
            formData.append('DocumentType', documentType);
            formData.append('Attachment', file);
            if (documentType === 'Catalog' && catalogSupplierId) {
              formData.append('CatalogSupplierId', catalogSupplierId);
            }
            return this.uploadsService.uploadFiles(formData).pipe(
              map(() => ({ fileName: file.name, success: true })),
              catchError(() => of({ fileName: file.name, success: false }))
            );
          }),
          toArray(),
          mergeMap((results) => [
            UploadsActions.uploadFilesComplete({ results }),
            UploadsActions.reloadFileUploadsGrid(),
          ])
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

  deleteFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.deleteFile),
      concatMap((action) => {
        return this.uploadsService.deleteFile(action.fileId).pipe(
          map(() => {
            return UploadsActions.deleteFileSuccess();
          }),
          catchError((error) => {
            return of(
              UploadsActions.deleteFileFailure({
                errorMessage: error,
              })
            );
          })
        );
      })
    )
  );

  loadCatalogSuppliers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UploadsActions.loadCatalogSuppliers),
      tap(() => this.uploadsFacade.clearCatalogSuppliers()),
      switchMap((action) =>
        this.fetchCatalogSuppliersRecursively(action.pageSize, 1).pipe(
          mergeMap((catalogSuppliers) => of(UploadsActions.loadCatalogSuppliersSuccess({ catalogSuppliers }))),
          catchError((error) => of(UploadsActions.loadCatalogSuppliersFailure({ errorMessage: error.message })))
        )
      )
    )
  );

  private fetchCatalogSuppliersRecursively(
    pageSize: number,
    currentPage: number
  ): Observable<Paginated<CatalogSupplier>> {
    return this.uploadsService.getCatalogSuppliers(pageSize, currentPage).pipe(
      expand((response: Paginated<CatalogSupplier>) => {
        if (currentPage + response.pageNumber - 1 < response.totalPages) {
          return this.uploadsService.getCatalogSuppliers(pageSize, currentPage + response.pageNumber).pipe();
        } else {
          return of();
        }
      }),
      reduce((acc: Paginated<CatalogSupplier>, curr: Paginated<CatalogSupplier>) => {
        if (!acc) {
          return { ...curr, items: [...curr.items] };
        }
        return {
          ...curr,
          items: [...acc.items, ...curr.items],
        };
      }, undefined)
    );
  }
}
