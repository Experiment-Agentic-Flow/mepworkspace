import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import * as ImportItemsActions from './import-items.actions';
import * as ImportItemsSelectors from './import-items.selectors';
import { UploadFile } from '../models/upload-file.model';

@Injectable({ providedIn: 'root' })
export class ImportItemsFacade {
  private readonly store = inject(Store);

  selectedFile$ = this.store.select(ImportItemsSelectors.getSelectedFile);

  fileSelected(id: string, file: File) {
    this.store.dispatch(ImportItemsActions.fileSelected({ file, id }));
  }

  fileUploadCancelled(file: UploadFile) {
    this.store.dispatch(ImportItemsActions.fileUploadCancelled({ file }));
  }
}
