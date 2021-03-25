import { orchestrationQuery } from './orchestration.selectors';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { OrchestrationPartialState } from './orchestration.reducer';

@Injectable()
export class OrchestrationFacade {
  actionsWithFeatureFlag$ = this.store.select(orchestrationQuery.getActionsWithFeatureFlag);

  constructor(private store: Store<OrchestrationPartialState>) {}
}
