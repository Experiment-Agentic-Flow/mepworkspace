import { Injectable } from '@angular/core';

import { Store, Action } from '@ngrx/store';

import * as fromOrchestration from './orchestration.reducer';

@Injectable()
export class OrchestrationFacade {

  constructor(private store: Store<fromOrchestration.OrchestrationPartialState>) {}

  dispatch(action: Action) {
    this.store.dispatch(action);
  }
}
