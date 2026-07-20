import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { toastMessageQuery } from './toast-message.selector';
import { ResetToastMessageConfig, ShowToastMessage } from './toast-message.actions';
import { ToastMessageConfig } from '../../models/shared/toast-message-config.model';
import { ToastMessageState } from './toast-message.reducer';

@Injectable({
  providedIn: 'root',
})
export class ToastMessageFacade {
  toastMessage$ = this.store.select(toastMessageQuery.getToastMessage);

  constructor(private store: Store<{ state: ToastMessageState }>) {}

  showToastMessage(toastMessageConfig: ToastMessageConfig) {
    this.store.dispatch(new ShowToastMessage(toastMessageConfig));
  }

  resetToastMessageConfig() {
    this.store.dispatch(new ResetToastMessageConfig());
  }
}
