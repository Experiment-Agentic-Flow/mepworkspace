import { Injectable, inject } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as FileGenerationActions from './file-generation.actions';
import * as FileGenerationSelectors from './file-generation.selectors';
import { ExportParameters } from '@hcworkspace/building-materials-publications/file-generation/model';

@Injectable()
export class FileGenerationFacade {
  private readonly store = inject(Store);

  loaded$ = this.store.pipe(select(FileGenerationSelectors.selectFileGenerationLoaded));
  allFileGeneration$ = this.store.pipe(select(FileGenerationSelectors.selectAllFileGeneration));
  selectedFileGeneration$ = this.store.pipe(select(FileGenerationSelectors.selectEntity));
  getExports$ = this.store.pipe(select(FileGenerationSelectors.selectExports));
  createExportError$ = this.store.pipe(select(FileGenerationSelectors.selectCreateExportError));
  isDownloading$ = this.store.pipe(select(FileGenerationSelectors.selectIsDownloading));
  isFailedToDownloadFile$ = this.store.pipe(select(FileGenerationSelectors.selectIsFailedToDownloadFile));
  selectedDownloadingFileName$ = this.store.pipe(select(FileGenerationSelectors.selectDownloadingFileName));
  publicationTypes$ = this.store.pipe(select(FileGenerationSelectors.selectPublicationTypes));
  manufacturers$ = this.store.pipe(select(FileGenerationSelectors.selectManufacturers));
  formats$ = this.store.pipe(select(FileGenerationSelectors.selectFormats));
  fieldSets$ = this.store.pipe(select(FileGenerationSelectors.selectFieldSets));
  createdExportId$ = this.store.pipe(select(FileGenerationSelectors.selectCreatedExportId));
  mergedExportId$ = this.store.pipe(select(FileGenerationSelectors.selectMergedExportId));
  deletedExportFileName$ = this.store.pipe(select(FileGenerationSelectors.selectDeletedExportFileName));
  lastProcessedExport$ = this.store.pipe(select(FileGenerationSelectors.selectLastProcessedExport));

  init() {
    this.store.dispatch(FileGenerationActions.fileGenerationInit());
  }

  getExports(): void {
    this.store.dispatch(FileGenerationActions.loadExports());
  }

  getExport(exportId: string): void {
    this.store.dispatch(FileGenerationActions.loadExport({ exportId }));
  }

  createExport(exportData: ExportParameters): void {
    this.store.dispatch(FileGenerationActions.createExport({ exportData }));
  }

  resetCreateExportError(): void {
    this.store.dispatch(FileGenerationActions.resetCreateExportError());
  }

  mergeExport(exportId: string): void {
    this.store.dispatch(FileGenerationActions.mergeExport({ exportId }));
  }

  deleteExport(exportId: string): void {
    this.store.dispatch(FileGenerationActions.deleteExport({ exportId }));
  }

  downloadFile(exportId: string, fileName: string): void {
    this.store.dispatch(FileGenerationActions.downloadFile({ exportId, fileName }));
  }

  getPublicationTypes(): void {
    this.store.dispatch(FileGenerationActions.loadPublicationTypes());
  }

  getManufacturers(publicationKey: number): void {
    this.store.dispatch(FileGenerationActions.loadManufacturers({ publicationKey }));
  }

  getFormats(): void {
    this.store.dispatch(FileGenerationActions.loadFormats());
  }

  getFieldSets(): void {
    this.store.dispatch(FileGenerationActions.loadFieldSets());
  }
}
