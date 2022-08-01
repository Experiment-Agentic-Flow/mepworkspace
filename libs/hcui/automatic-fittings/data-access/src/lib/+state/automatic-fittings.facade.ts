import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AutomaticFittingsActions from './automatic-fittings.actions';

@Injectable()
export class AutomaticFittingsFacade {
  constructor(private readonly store: Store) {}

  setNodeResponse(nodeResponse: any[]) {
    this.store.dispatch(AutomaticFittingsActions.setNodeResponse({ nodeResponse: nodeResponse }));
  }
}
