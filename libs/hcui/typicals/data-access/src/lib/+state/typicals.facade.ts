import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';
import { TypicalsPartialState } from './typicals.reducer';
import { typicalsQuery } from './typicals.selectors';
import { CreateTypicalRequest } from '@hcworkspace/hcui/typicals/model';

@Injectable({
  providedIn: 'root',
})
export class TypicalsFacade {
  isTypicalSuccessfullyCreated$ = this.store.select(typicalsQuery.getIsTypicalSuccessfullyCreated);
  isTypicalSuccessfullyUpdated$ = this.store.select(typicalsQuery.getIsTypicalSuccessfullyUpdated);
  isExistingTypical$ = this.store.select(typicalsQuery.getIsExistingTypical);
  typicalLineItems$ = this.store.select(typicalsQuery.getTypicalLineItems);

  constructor(private store: Store<TypicalsPartialState>) {}

  createTypical(typicalData: CreateTypicalRequest) {
    this.store.dispatch(TypicalsActions.createTypical({ typicalData }));
  }

  editTypical(typicalData: { estimateId: string; name: string}) {
    this.store.dispatch(TypicalsActions.editTypical({ typicalData }));
  }

  resetTypicalCreated() {
    this.store.dispatch(TypicalsActions.resetTypicalCreated());
  }

  isExistingTypical(typicalData: { estimateId: string; name: string }) {
    this.store.dispatch(TypicalsActions.checkIsExistingTypical({ typicalData }));
  }

  getTypicalLineItems(estimateId: string, typicalHeaderId: string) {
    this.store.dispatch(TypicalsActions.getTypicalLineItems({estimateId, typicalHeaderId}));
  }
}
