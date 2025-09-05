import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import * as fromUploads from './uploads.reducer';
import { Actions } from '@ngrx/effects';
import { uploadsQuery } from './uploads.selectors';

@Injectable()
export class QuickAddsAssistantUploadsFacade {
  uploads$ = this.store.select(uploadsQuery.getUploads);

  constructor(
    protected store: Store<fromUploads.UploadsPartialState>,
    protected actions$: Actions
  ) {}

  uploadCSVFile(file: File): void {
    this.store.dispatch(UploadsActions.uploadCSVFile({ file }));
  }

  loadUploads(pageSize: number, pageNumber: number) {
    this.store.dispatch(UploadsActions.loadUploads({ pageSize, pageNumber }));
  }

  clearCSVUploaded(): void {
    this.store.dispatch(UploadsActions.clearCSVUploaded());
  }

  reloadUploads(): void {
    this.store.dispatch(UploadsActions.reloadUploads());
  }

  resetReloadUploads(): void {
    this.store.dispatch(UploadsActions.resetReloadUploads());
  }

  clearUploads(): void {
    this.store.dispatch(UploadsActions.clearUploads());
  }

  pause(fileUploadId: number, fileName: string): void {
    this.store.dispatch(UploadsActions.pause({ fileUploadId, fileName }));
  }

  resume(fileUploadId: number): void {
    this.store.dispatch(UploadsActions.resume({ fileUploadId }));
  }

  cancel(fileUploadId: number, fileName: string): void {
    this.store.dispatch(UploadsActions.cancel({ fileUploadId, fileName }));
  }
}
