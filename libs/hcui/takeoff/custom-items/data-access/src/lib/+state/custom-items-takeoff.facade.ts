import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffPartialState } from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffSelectors from './custom-items-takeoff.selectors';
import * as CustomItemsTakeoffSearchActions from './containers/custom-items-takeoff-search/custom-items-takeoff-search.actions';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({ providedIn: 'root' })
export class CustomItemsTakeoffFacade {
  contentCatalog$: Observable<string>;
  replaceItem$: Observable<EstimateLineItem>;
  contentSize$: Observable<string>;

  constructor(
    private store: Store<CustomItemsTakeoffPartialState>,
    private actions$: Actions
  ) {
    this.contentCatalog$ = this.store.select(CustomItemsTakeoffSelectors.getContentCatalog);
    this.replaceItem$ = this.actions$.pipe(ofType(CustomItemsTakeoffSearchActions.initiateReplaceItem));
    this.contentSize$ = this.store.select(CustomItemsTakeoffSelectors.getContentSize);
  }

  loadCustomItems() {
    this.store.dispatch(CustomItemsTakeoffAction.refreshCustomItems());
  }

  takeoffRecommendedCustomItem(content: EstimateLineItem, annotationCount: number) {
    this.store.dispatch(CustomItemsTakeoffAction.recommendedContentSelected({ content, annotationCount }));
  }
}
