import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as DownloadFilesActions from './download-files.actions';
import * as fromDownloadFiles from './download-files.reducer';
import { downloadFilesQuery } from './download-files.selectors';
import { FileDownloadParams, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';

@Injectable()
export class Vendorweb3dDownloadFilesFacade {
  downloadsList$ = this.store.select(downloadFilesQuery.getDownloadsList);
  downloadHistoryList$ = this.store.select(downloadFilesQuery.getDownloadHistoryList);
  downloadFiles$ = this.store.select(downloadFilesQuery.getDownloadFiles);
  downloadFilesFailure$ = this.actions$.pipe(ofType(DownloadFilesActions.downloadFilesFailure));
  downloadCSV$ = this.store.select(downloadFilesQuery.getDownloadCSV);
  downloadCSVFailure$ = this.actions$.pipe(ofType(DownloadFilesActions.downloadCSVFailure));
  routePopupDoNotShow$ = this.store.select(downloadFilesQuery.getRoutePopupDoNotShow);
  applicationVersion$ = this.store.select(downloadFilesQuery.getApplicationVersion);

  constructor(
    protected store: Store<fromDownloadFiles.DownloadFilesPartialState>,
    protected actions$: Actions
  ) {}

  addDownloads(productFiles: ProductDetailsFile[], screenType: string, previousDownloadsListLength?: number): void {
    this.store.dispatch(
      DownloadFilesActions.addDownloads({
        productFiles,
        screenType,
        addedItemsCount: productFiles.length,
        previousDownloadsListLength,
      })
    );
  }

  removeDownload(productFileId: string): void {
    this.store.dispatch(DownloadFilesActions.removeDownload({ productFileId }));
  }

  clearDownloadsList(): void {
    this.store.dispatch(DownloadFilesActions.clearDownloadsList());
  }

  loadDownloadHistory(pageSize: number, pageNumber: number): void {
    this.store.dispatch(DownloadFilesActions.loadDownloadHistory({ pageSize, pageNumber }));
  }

  clearDownloadsHistory(): void {
    this.store.dispatch(DownloadFilesActions.clearDownloadsHistory());
  }

  downloadFiles(files: FileDownloadParams[], challenge: string): void {
    this.store.dispatch(DownloadFilesActions.downloadFiles({ params: files, challenge }));
  }

  clearDownloadFiles(): void {
    this.store.dispatch(DownloadFilesActions.clearDownloadFiles());
  }

  downloadCSV(): void {
    this.store.dispatch(DownloadFilesActions.downloadCSV());
  }

  clearDownloadCSV(): void {
    this.store.dispatch(DownloadFilesActions.clearDownloadCSV());
  }

  routePopupDoNotShow(routePopupDoNotShow: boolean): void {
    this.store.dispatch(DownloadFilesActions.routePopupDoNotShow({ routePopupDoNotShow }));
  }

  applicationVersion(applicationVersion: number): void {
    this.store.dispatch(DownloadFilesActions.applicationVersion({ applicationVersion }));
  }

  fetchLatestProductImage(productId: number): void {
    this.store.dispatch(DownloadFilesActions.fetchLatestProductImage({ productId }));
  }
}
