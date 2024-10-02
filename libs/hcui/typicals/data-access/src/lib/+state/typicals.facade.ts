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
  itemsSuccesfullyAddedToTypical = this.store.select(typicalsQuery.getItemsSuccesfullyAddedToTypical);
  isExistingTypical$ = this.store.select(typicalsQuery.getIsExistingTypical);
  isErrorOnTypical$ = this.store.select(typicalsQuery.getIsErrorOnTypical);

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

  addItemsToTypical(estimateId: string, typicalHeaderId: string, typicalItemIds: string[]) {
    this.store.dispatch(TypicalsActions.addItemsToTypical({typicalInfo: { estimateId, typicalHeaderId, typicalItemIds }}));
  }
}
