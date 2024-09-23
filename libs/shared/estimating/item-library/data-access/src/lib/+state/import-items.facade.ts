import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import * as ImportItemsActions from './import-items.actions';
import * as ImportItemsSelectors from './import-items.selectors';

@Injectable({ providedIn: 'root' })
export class ImportItemsFacade {
  
  private readonly store = inject(Store);

  selectedFile$ = this.store.select(ImportItemsSelectors.getSelectedFile);
  importStatus$ = this.store.select(ImportItemsSelectors.getImportStatus);

  fileUploadCancelled() {
    this.store.dispatch(ImportItemsActions.fileUploadCancelled());
  }

  fileImportCancelled() {
    this.store.dispatch(ImportItemsActions.importCancelRequested());
  }

  retryImport() {
    this.store.dispatch(ImportItemsActions.retryImport());
  }

  startImport(file: File) {
    this.store.dispatch(ImportItemsActions.startImport({ file }));
  }

  confirmImport() {
    this.store.dispatch(ImportItemsActions.confirmImport());
  }
}
