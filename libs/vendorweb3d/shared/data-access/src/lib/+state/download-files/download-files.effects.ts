import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Vendorweb3dDownloadFilesFacade } from './download-files.facade';
import * as DownloadFilesActions from './download-files.actions';
import { catchError, map, switchMap, tap, mergeMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { DownloadHistory, Paginated } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService } from '../../services/download-files/download-files.services';

@Injectable()
export class Vendorweb3dDownloadFilesEffects {
  constructor(
    protected actions$: Actions,
    protected downloadFilesFacade: Vendorweb3dDownloadFilesFacade,
    protected downloadFilesService: DownloadFilesService
  ) {}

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
          items: accumulatedData ? [...accumulatedData?.items, ...response.items] : [...response.items],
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
          .downloadFiles(action.params)
          .pipe(map((downloadFiles) => DownloadFilesActions.downloadFilesSuccess({ downloadFiles })))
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
}
