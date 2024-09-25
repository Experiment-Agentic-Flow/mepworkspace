import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ImportItemsActions from './import-items.actions';
import * as ImportItemsSelectors from './import-items.selectors';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({ providedIn: 'root' })
export class ImportItemsFacade {
  
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  selectedFile$ = this.store.select(ImportItemsSelectors.getSelectedFile);
  importStatus$ = this.store.select(ImportItemsSelectors.getImportStatus);
  confirmImportFailed$ = this.actions$.pipe(
    ofType(ImportItemsActions.confirmingImportFailed)
  );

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
