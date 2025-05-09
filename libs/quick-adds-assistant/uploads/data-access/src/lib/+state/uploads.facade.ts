import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import * as fromUploads from './uploads.reducer';
import { Actions } from '@ngrx/effects';

@Injectable()
export class QuickAddsAssistantUploadsFacade {
  constructor(
    protected store: Store<fromUploads.UploadsPartialState>,
    protected actions$: Actions
  ) {}

  uploadCSVFile(fileName: string): void {
    this.store.dispatch(UploadsActions.uploadCSVFile({ fileName }));
  }
}
