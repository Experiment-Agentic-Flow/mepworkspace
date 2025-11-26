import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import * as fromUploads from './uploads.reducer';
import { Actions } from '@ngrx/effects';
import { uploadsQuery } from './uploads.selectors';

@Injectable()
export class MaterialsGptUploadsFacade {
  fileUploads$ = this.store.select(uploadsQuery.getFileUploads);
  catalogSuppliers$ = this.store.select(uploadsQuery.getCatalogSuppliers);

  constructor(
    protected store: Store<fromUploads.UploadsPartialState>,
    protected actions$: Actions
  ) {}

  uploadFiles(files: File[], documentType: string, catalogSupplierId?: string): void {
    this.store.dispatch(UploadsActions.uploadFiles({ files, documentType, catalogSupplierId }));
  }

  loadFileUploads(pageSize: number, pageNumber: number, sortBy: string, sortDirection: string): void {
    this.store.dispatch(UploadsActions.loadFileUploads({ pageSize, pageNumber, sortBy, sortDirection }));
  }

  reloadFileUploadsGrid(): void {
    this.store.dispatch(UploadsActions.reloadFileUploadsGrid());
  }

  clearFileUploaded(): void {
    this.store.dispatch(UploadsActions.clearFileUploaded());
  }

  resetReloadFileUploads(): void {
    this.store.dispatch(UploadsActions.resetReloadFileUploads());
  }

  clearFileUploads(): void {
    this.store.dispatch(UploadsActions.clearFileUploads());
  }

  deleteFile(fileId: number, fileName: string): void {
    this.store.dispatch(UploadsActions.deleteFile({ fileId, fileName }));
  }

  loadCatalogSuppliers(pageSize: number, pageNumber: number): void {
    this.store.dispatch(UploadsActions.loadCatalogSuppliers({ pageSize, pageNumber }));
  }

  clearCatalogSuppliers(): void {
    this.store.dispatch(UploadsActions.clearCatalogSuppliers());
  }
}
