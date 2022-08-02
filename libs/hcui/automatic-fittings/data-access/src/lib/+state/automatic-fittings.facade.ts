import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { automaticFittingsQuery } from './automatic-fittings.selectors';

@Injectable()
export class AutomaticFittingsFacade {
  nodeResponse$ = this.store.select(automaticFittingsQuery.getNodeSolverNodes);
  
  constructor(private readonly store: Store) {}

  setNodeResponse(nodeResponse: any[]) {
    this.store.dispatch(AutomaticFittingsActions.setNodeResponse({ nodeResponse: nodeResponse }));
  }
}
