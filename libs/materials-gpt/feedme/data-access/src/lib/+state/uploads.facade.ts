import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import * as fromUploads from './uploads.reducer';
import { Actions } from '@ngrx/effects';
import { uploadsQuery } from './uploads.selectors';
import { filter, firstValueFrom, map } from 'rxjs';
import CustomStore from 'devextreme/data/custom_store';
import { UploadsGridSortBy, UploadsGridSortDirection } from '@hcworkspace/materials-gpt/feedme/model';
import {
  mapSortBy,
  mapSortDirection,
} from '../../../../feature/src/lib/components/uploads-grid/uploads-grid-sort.utils';
type DxFilter = [string, string, string | number | boolean | null] | DxFilter[] | null | undefined;

@Injectable()
export class MaterialsGptUploadsFacade {
  fileUploads$ = this.store.select(uploadsQuery.getFileUploads);
  catalogSuppliers$ = this.store.select(uploadsQuery.getCatalogSuppliers);
  toggleUploadsGridSearch$ = this.store.select(uploadsQuery.getToggleUploadsGridSearch);
  previewFile$ = this.store.select(uploadsQuery.getPreviewFile);

  constructor(
    protected store: Store<fromUploads.UploadsPartialState>,
    protected actions$: Actions
  ) {}

  uploadFiles(files: File[], documentType: string, catalogSupplierId?: string): void {
    this.store.dispatch(UploadsActions.uploadFiles({ files, documentType, catalogSupplierId }));
  }

  loadFileUploads(
    pageSize: number,
    pageNumber: number,
    sortBy: string,
    sortDirection: string,
    searchText?: string,
    documentTypes?: string
  ): void {
    this.store.dispatch(
      UploadsActions.loadFileUploads({ pageSize, pageNumber, sortBy, sortDirection, searchText, documentTypes })
    );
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

  getGridDataSource(totalResultCountChange?: (count: number) => void, searchText?: string): CustomStore {
    return new CustomStore({
      key: 'id',
      load: (loadOptions) => {
        const documentTypes = this.extractDocumentTypeFilter(loadOptions.filter);
        console.log(documentTypes);
        const page = Math.floor(loadOptions.skip / loadOptions.take) + 1;
        const pageSize = loadOptions.take;
        let sortDescriptor = loadOptions.sort?.[0];
        let sortBy: UploadsGridSortBy = sortDescriptor ? mapSortBy(sortDescriptor.selector) : null;
        let sortDirection: UploadsGridSortDirection = sortDescriptor ? mapSortDirection(sortDescriptor.desc) : null;
        this.clearFileUploads();
        this.loadFileUploads(pageSize, page, sortBy, sortDirection, searchText, documentTypes);
        return firstValueFrom(
          this.fileUploads$.pipe(
            filter((state) => state.pageSize === pageSize && state.pageNumber === page),
            map((state) => {
              if (totalResultCountChange) {
                totalResultCountChange(state.totalItems);
              }
              return {
                data: state.items,
                totalCount: state.totalItems,
              };
            })
          )
        );
      },
    });
  }

  extractDocumentTypeFilter(filter: DxFilter): string | undefined {
    if (!Array.isArray(filter)) {
      return;
    }
    if (filter.length === 3 && filter[0] === 'documentType' && filter[1] === '=') {
      return `documentTypes=${filter[2]}`;
    }

    let result = '';

    for (const item of filter) {
      if (Array.isArray(item)) {
        const nested = this.extractDocumentTypeFilter(item);
        if (nested) {
          result += nested + '&';
        }
      }
    }

    return result ? result.replace(/&+$/, '') : undefined;
  }

  toggleUploadsGridSearch(): void {
    this.store.dispatch(UploadsActions.toggleUploadsGridSearch());
  }

  resetUploadsGridSearch(): void {
    this.store.dispatch(UploadsActions.resetUploadsGridSearch());
  }

  downloadFile(fileId: number, fileName: string): void {
    this.store.dispatch(UploadsActions.downloadFile({ fileId, fileName }));
  }

  previewFile(fileId: number): void {
    this.store.dispatch(UploadsActions.previewFile({ fileId }));
  }

  clearPreviewFile(): void {
    this.store.dispatch(UploadsActions.clearPreviewFile());
  }
}
