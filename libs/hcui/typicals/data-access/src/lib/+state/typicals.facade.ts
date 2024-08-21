import { TypicalsService } from './../services/typicals.service';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';
import { TypicalsPartialState } from './typicals.reducer';
import { typicalsQuery } from './typicals.selectors';

@Injectable({
  providedIn: 'root',
})
export class TypicalsFacade {
  isTypicalSuccessfullyCreated$ = this.store.select(typicalsQuery.getIsTypicalSuccessfullyCreated);
  typicalItemExists$ = this.store.select(typicalsQuery.getIsTypicalItemExists);

  constructor(private store: Store<TypicalsPartialState>, private typicalsService: TypicalsService) {}

  createTypical(typicalData: { estimateId: string; name: string }) {
    this.store.dispatch(TypicalsActions.createTypical({ typicalData }));
  }

  resetTypicalCreated() {
    this.store.dispatch(TypicalsActions.resetTypicalCreated());
  }

  typicalItemExists(typicalData: { estimateId: string; name: string } ) {
    //return this.typicalsService.typicalsItemExists(typicalData);
    this.store.dispatch(TypicalsActions.checkTypicalsItemExists({typicalData}));
  }
}
