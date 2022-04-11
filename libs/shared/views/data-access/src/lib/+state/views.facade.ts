import { Injectable } from '@angular/core';
import { View } from '@hcworkspace/shared/views/model';
import { select, Store, Action } from '@ngrx/store';

import * as ViewsActions from './views.actions';
import * as ViewsFeature from './views.reducer';
import * as ViewsSelectors from './views.selectors';

@Injectable()
export class ViewsFacade {

  loaded$ = this.store.pipe(select(ViewsSelectors.getViewsLoaded));
  allViews$ = this.store.pipe(select(ViewsSelectors.getAllViews));

  constructor(private readonly store: Store) {}

  loadViewsForEstimate(estimateId: string) {
    this.store.dispatch(ViewsActions.loadViews({ estimateJobId: estimateId}))
  }

  createView(view: View) {
    this.store.dispatch(ViewsActions.createView({view: view }));
  }
}
