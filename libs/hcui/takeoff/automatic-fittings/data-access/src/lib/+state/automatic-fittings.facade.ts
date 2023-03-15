import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ToggleQuery from './automatic-fittings-toggle/automatic-fittings-toggle.selectors';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { automaticFittingsQuery } from './automatic-fittings.selectors';

@Injectable()
export class AutomaticFittingsFacade {
  isFittingGenerationEnabled$ = this.store.select(ToggleQuery.getIsFittingGenerationEnabled);

  nodeSolverResults$ = this.store.select(automaticFittingsQuery.getNodeSolverResults);

  constructor(private readonly store: Store) {}

  setNodeSolverResults(nodeResponse: any[]) {
    this.store.dispatch(AutomaticFittingsActions.setNodeSolverResults({ nodeSolverResults: nodeResponse }));
  }
}
