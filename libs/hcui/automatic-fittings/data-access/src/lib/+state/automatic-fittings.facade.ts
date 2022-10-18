import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { automaticFittingsQuery } from './automatic-fittings.selectors';

@Injectable()
export class AutomaticFittingsFacade {
  nodeSolverResults$ = this.store.select(automaticFittingsQuery.getNodeSolverResults);
  
  constructor(private readonly store: Store) {}

  setNodeSolverResults(nodeResponse: any[]) {
    this.store.dispatch(AutomaticFittingsActions.setNodeSolverResults({ nodeSolverResults: nodeResponse }));
  }
}
