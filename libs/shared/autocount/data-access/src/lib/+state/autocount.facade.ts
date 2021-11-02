import { Injectable } from '@angular/core';
import { SearchTemplate } from '@hcworkspace/shared/autocount/model';
import { select, Store } from '@ngrx/store';
import * as AutocountActions from './autocount.actions';
import { AutocountPartialState } from './autocount.reducer';
import * as AutocountSelectors from './autocount.selectors';

@Injectable({
  providedIn: 'root',
})
export class AutocountFacade {
  activeDrawingSearches$ = this.store.pipe(select(AutocountSelectors.getActiveDrawingSearches));

  constructor(private store: Store<AutocountPartialState>) {}

  loadSearchResults(drawingUrl: string) {
    this.store.dispatch(AutocountActions.loadSearchResults(drawingUrl));
  }

  createPatternSearch(template: SearchTemplate) {
    this.store.dispatch(AutocountActions.createPatternSearch(template));
  }
}
