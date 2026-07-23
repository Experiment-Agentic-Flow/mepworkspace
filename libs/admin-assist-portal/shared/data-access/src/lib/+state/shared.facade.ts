import { Injectable } from '@angular/core';
import { OnCancel, OnSubmit, ResetModal, SharedActionTypes, ShowModal } from './shared.actions';
import { SharedState } from './shared.reducer';
import { Store } from '@ngrx/store';
import { sharedQuery } from './shared.selector';
import { InfoModal } from '@hcworkspace/admin-assist-portal/shared/model';
import { Actions, ofType } from '@ngrx/effects';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedFacade {
  infoModal$ = this.store.select(sharedQuery.getInfoModal);
  onSubmit$ = this.actions$.pipe(ofType(SharedActionTypes.OnSubmit)) as Observable<void>;
  onCancel$ = this.actions$.pipe(ofType(SharedActionTypes.OnCancel)) as Observable<void>;

  constructor(
    private store: Store<{ state: SharedState }>,
    private actions$: Actions
  ) {}

  showModal(infoModal: InfoModal) {
    this.store.dispatch(new ShowModal(infoModal));
  }

  onSubmit() {
    this.store.dispatch(new OnSubmit());
  }

  onCancel() {
    this.store.dispatch(new OnCancel());
  }

  resetModal() {
    this.store.dispatch(new ResetModal());
  }
}
