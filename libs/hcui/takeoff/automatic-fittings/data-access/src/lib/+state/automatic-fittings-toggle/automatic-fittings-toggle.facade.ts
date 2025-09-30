import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AutomaticFittingsAction from './automatic-fittings-toggle.actions';
import * as AutomaticFittingQuery from './automatic-fittings-toggle.selectors';

@Injectable({ providedIn: 'any' })
export class AutomaticFittingsToggleFacade {
  isFittingGenerationEnabled$ = this.store.select(AutomaticFittingQuery.getIsFittingGenerationEnabled);
  isFittingGenerationSupported = this.store.selectSignal(AutomaticFittingQuery.getIsFittingGenerationSupported);

  constructor(private readonly store: Store) {}

  generateFittingsToggled() {
    this.store.dispatch(AutomaticFittingsAction.generateFittingsToggled());
  }
}
