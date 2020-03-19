import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { ModalPartialState } from './modal.reducer';
import { modalQuery } from './modal.selectors';
import { LoadModal } from './modal.actions';

@Injectable()
export class ModalFacade {
  loaded$ = this.store.pipe(select(modalQuery.getLoaded));
  allModal$ = this.store.pipe(select(modalQuery.getAllModal));
  selectedModal$ = this.store.pipe(select(modalQuery.getSelectedModal));

  constructor(private store: Store<ModalPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadModal());
  }
}
