import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { automaticFittingsQuery } from './automatic-fittings.selectors';

@Injectable()
export class AutomaticFittingsToggleFacade {
  isFittingGenerationEnabled$ = this.store.select(automaticFittingsQuery.getIsFittingGenerationEnabled);

  constructor(private readonly store: Store) {

  }

  generateFittingsToggled(toggleValue: boolean) {
    this.store.dispatch(AutomaticFittingsActions.generateFittingsToggled({ toggleValue}));
  }
}
