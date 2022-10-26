import { Injectable } from '@angular/core';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { select, Store, Action } from '@ngrx/store';

import * as ViewsActions from './views.actions';
import { viewsQuery } from './views.selectors';
import * as ViewsSelectors from './views.selectors';

@Injectable()
export class ViewsFacade {
  loaded$ = this.store.select(viewsQuery.getViewsLoaded);
  allViews$ = this.store.select(viewsQuery.getAllViews);

  constructor(private readonly store: Store) {}

  loadViewsForEstimate(estimateId: string) {
    this.store.dispatch(ViewsActions.loadViews({ estimateJobId: estimateId }));
  }

  createPinnedView(view: View) {
    this.store.dispatch(ViewsActions.createPinnedView({ view: view }));
  }

  createLinkedView(openingLink: View, closingLink: View) {
    this.store.dispatch(ViewsActions.createLinkedView({ openingLink, closingLink }));
  }

  deletePinnedView(view: View) {
    this.store.dispatch(ViewsActions.deletePinnedView({ view: view }));
  }
}
