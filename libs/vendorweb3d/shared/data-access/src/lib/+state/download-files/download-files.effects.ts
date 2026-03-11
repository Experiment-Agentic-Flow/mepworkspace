import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dDownloadFilesFacade } from './download-files.facade';
import * as DownloadFilesActions from './download-files.actions';
import { catchError, map, switchMap, tap, mergeMap, withLatestFrom } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { DownloadHistory, Paginated } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadService } from '../../services/download/download.service';
import { ProductDetailsService } from '../../services/product/product-details.service';
import { Action, Store } from '@ngrx/store';
import { StateRestoreService } from '../../services/state-restore/state-restore.service';
import { downloadFilesInitialState, Vendorweb3dDownloadFilesState } from './download-files.reducer';
import { getDownloadFilesState } from './download-files.selectors';

@Injectable()
export class Vendorweb3dDownloadFilesEffects {
  constructor(
    protected actions$: Actions,
    protected downloadFilesFacade: Vendorweb3dDownloadFilesFacade,
    protected downloadFilesService: DownloadService,
    protected productDetailsService: ProductDetailsService,
    protected stateRestoreService: StateRestoreService,
    protected store: Store<{ downloadFiles: Vendorweb3dDownloadFilesState }>
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: DownloadFilesActions.downloadsEffectsInit.type };
  }

  initEffect$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DownloadFilesActions.downloadsEffectsInit),
      withLatestFrom(this.store.select(getDownloadFilesState)),
      map(([_, currentState]) => {
        const restoredState = this.stateRestoreService.restoreState(currentState, downloadFilesInitialState);

        return DownloadFilesActions.updateDownloadsState({ restoredState });
      })
    )
  );

  loadDownloadHistory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DownloadFilesActions.loadDownloadHistory),
      tap(() => this.downloadFilesFacade.clearDownloadsHistory()),
      switchMap((action) =>
        this.fetchDownloadHistoryRecursively(action.pageSize, 1).pipe(
          mergeMap((downloadHistory) => of(DownloadFilesActions.loadDownloadHistorySuccess({ downloadHistory }))),
          catchError((error) => of(DownloadFilesActions.loadDownloadHistoryFailure({ errorMessage: error.message })))
        )
      )
    )
  );

  private fetchDownloadHistoryRecursively(
    pageSize: number,
    currentPage: number,
    accumulatedData?: Paginated<DownloadHistory>
  ): Observable<Paginated<DownloadHistory>> {
    return this.downloadFilesService.getDownloadHistory(pageSize, currentPage).pipe(
      switchMap((response: Paginated<DownloadHistory>) => {
        const allData = {
          ...response,
          items: accumulatedData ? [...accumulatedData.items, ...response.items] : [...response.items],
        };
        if (currentPage >= response.totalPages) {
          return of(allData);
        } else {
          return this.fetchDownloadHistoryRecursively(pageSize, currentPage + 1, allData);
        }
      })
    );
  }

  downloadFiles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DownloadFilesActions.downloadFiles),
      switchMap((action) =>
        this.downloadFilesService
          .downloadFiles(action.params, action.challenge)
          .pipe(
            map((downloadFiles) => DownloadFilesActions.downloadFilesSuccess({ downloadFiles })),
            catchError((error) => of(DownloadFilesActions.downloadFilesFailure({ errorMessage: error })))
          )
      )
    )
  );

  downloadCSV$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DownloadFilesActions.downloadCSV),
      switchMap(() =>
        this.downloadFilesService.downloadCSV().pipe(
          map((text) => {
            return DownloadFilesActions.downloadCSVSuccess({ text });
          }),
          catchError((error) => of(DownloadFilesActions.downloadCSVFailure({ errorMessage: error })))
        )
      )
    )
  );

  fetchLatestProductImage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DownloadFilesActions.fetchLatestProductImage),
      mergeMap((action) =>
        this.productDetailsService.getProductDetails(action.productId).pipe(
          map((productDetails) =>
            DownloadFilesActions.fetchLatestProductImageSuccess({ productDetails })
          ),
          catchError((error) =>
            of(DownloadFilesActions.fetchLatestProductImageFailure({ errorMessage: error.message }))
          )
        )
      )
    )
  );
}
