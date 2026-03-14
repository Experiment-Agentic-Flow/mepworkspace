import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';

import * as FileProcessingActions from './file-processing.actions';
import * as FileProcessingSelectors from './file-processing.selectors';

@Injectable()
export class FileProcessingFacade {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  loaded$ = this.store.pipe(select(FileProcessingSelectors.selectFileProcessingLoaded));
  allFileProcessing$ = this.store.pipe(select(FileProcessingSelectors.selectAllFileProcessing));
  selectedFileProcessing$ = this.store.pipe(select(FileProcessingSelectors.selectEntity));
  uploadFileStatus$ = this.store.pipe(select(FileProcessingSelectors.selectUploadFileStatus));
  manufacturers$ = this.store.pipe(select(FileProcessingSelectors.selectManufacturers));
  fileProcessingJobs$ = this.store.pipe(select(FileProcessingSelectors.selectFileProcessingJobs));

  saveFileMetadataSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.saveFileMetadataSuccess));

  uploadFile(file: File): void {
    this.store.dispatch(FileProcessingActions.uploadFile({ file }));
  }

  deleteFile(id: string): void {
    this.store.dispatch(FileProcessingActions.deleteFile({ id }));
  }

  getManufacturers(): void {
    this.store.dispatch(FileProcessingActions.loadManufacturers());
  }

  saveFileMetadata(metadata: any): void {
    this.store.dispatch(FileProcessingActions.saveFileMetadata({ metadata }));
  }

  getFiles(): void {
    this.store.dispatch(FileProcessingActions.getFiles());
  }
}
