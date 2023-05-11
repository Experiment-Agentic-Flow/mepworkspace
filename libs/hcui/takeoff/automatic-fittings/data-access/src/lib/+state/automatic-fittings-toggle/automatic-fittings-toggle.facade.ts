import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AutomaticFittingsAction from './automatic-fittings-toggle.actions';
import * as AutomaticFittingQuery from './automatic-fittings-toggle.selectors';

@Injectable({ providedIn: 'any' })
export class AutomaticFittingsToggleFacade {
  isFittingGenerationEnabled$ = this.store.select(AutomaticFittingQuery.getIsFittingGenerationEnabled);

  constructor(private readonly store: Store) {}

  generateFittingsToggleInit() {
    this.store.dispatch(AutomaticFittingsAction.generateFittingsToggleInit());
  }

  generateFittingsToggled() {
    this.store.dispatch(AutomaticFittingsAction.generateFittingsToggled());
  }
}
