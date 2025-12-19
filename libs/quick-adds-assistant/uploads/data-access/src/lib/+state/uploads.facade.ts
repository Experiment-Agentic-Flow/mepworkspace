import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import * as fromUploads from './uploads.reducer';
import { Actions } from '@ngrx/effects';
import { uploadsQuery } from './uploads.selectors';

@Injectable()
export class QuickAddsAssistantUploadsFacade {
  fileUploads$ = this.store.select(uploadsQuery.getFileUploads);
  resultUploads$ = this.store.select(uploadsQuery.getResultUploads);

  constructor(
    protected store: Store<fromUploads.UploadsPartialState>,
    protected actions$: Actions
  ) {}

  uploadFile(file: File): void {
    this.store.dispatch(UploadsActions.uploadFile({ file }));
  }

  loadFileUploads(pageSize: number, pageNumber: number) {
    this.store.dispatch(UploadsActions.loadFileUploads({ pageSize, pageNumber }));
  }

  loadResultUploads(pageSize: number, pageNumber: number) {
    this.store.dispatch(UploadsActions.loadResultUploads({ pageSize, pageNumber }));
  }

  clearFileUploaded(): void {
    this.store.dispatch(UploadsActions.clearFileUploaded());
  }

  reloadFileUploadsGrid(): void {
    this.store.dispatch(UploadsActions.reloadFileUploadsGrid());
  }

  resetReloadFileUploads(): void {
    this.store.dispatch(UploadsActions.resetReloadFileUploads());
  }

  clearFileUploads(): void {
    this.store.dispatch(UploadsActions.clearFileUploads());
  }

  reloadResultUploadsGrid(): void {
    this.store.dispatch(UploadsActions.reloadResultUploadsGrid());
  }

  resetReloadResultUploads(): void {
    this.store.dispatch(UploadsActions.resetReloadResultUploads());
  }

  clearResultUploads(): void {
    this.store.dispatch(UploadsActions.clearResultUploads());
  }

  pauseFileUpload(fileUploadId: number, fileName: string): void {
    this.store.dispatch(UploadsActions.pauseFileUpload({ fileUploadId, fileName }));
  }

  resumeFileUpload(fileUploadId: number): void {
    this.store.dispatch(UploadsActions.resumeFileUpload({ fileUploadId }));
  }

  cancelFileUpload(fileUploadId: number, fileName: string): void {
    this.store.dispatch(UploadsActions.cancelFileUpload({ fileUploadId, fileName }));
  }

  cancelResultUpload(resultUploadId: number, fileName: string): void {
    this.store.dispatch(UploadsActions.cancelResultUpload({ resultUploadId, fileName }));
  }

  uploadResult(files: File[], isTrainingData: boolean): void {
    this.store.dispatch(UploadsActions.uploadResult({ files, isTrainingData }));
  }

  selectResultUploads(resultUploadIds: string[]): void {
    this.store.dispatch(UploadsActions.selectedResultUploadIds({ resultUploadIds }));
  }

  clearSelectedResultUploads(): void {
    this.store.dispatch(UploadsActions.clearSelectedResultUploads());
  }

  generateAnalyticsReport(resultUploadIds: string[]): void {
    this.store.dispatch(UploadsActions.generateAnalyticsReport({ resultUploadIds }));
  }

  clearAnalyticsReportDownloadUrl(): void {
    this.store.dispatch(UploadsActions.clearAnalyticsReportDownloadUrl());
  }

  deleteFromTrainingData(reportId: number, reportName: string): void {
    this.store.dispatch(UploadsActions.deleteFromTrainingData({ reportId, reportName }));
  }
}
