import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffPartialState } from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffSelectors from './custom-items-takeoff.selectors';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({ providedIn: 'root' })
export class CustomItemsTakeoffFacade {
  contentSize$ = this.store.select(CustomItemsTakeoffSelectors.getContentSize);
  contentCatalog$: Observable<string>;
  refreshCustomItems$: Observable<void>;
  replaceItem$: Observable<EstimateLineItem>;

  constructor(private store: Store<CustomItemsTakeoffPartialState>, private actions$: Actions) {
    this.contentCatalog$ = this.store.select(CustomItemsTakeoffSelectors.getContentCatalog);
    this.replaceItem$ = this.actions$.pipe(ofType(CustomItemsTakeoffAction.replaceItemInitiated));
    this.refreshCustomItems$ = this.actions$.pipe(ofType(CustomItemsTakeoffAction.refreshCustomItems));
  }

  isDisplayTakeoffCustomItemPanel$: Observable<boolean> = this.store.select(
    CustomItemsTakeoffSelectors.getIsDisplayTakeoffCustomItemPanel
  );
  isDisplayCreateCustomItemPanel$: Observable<boolean> = this.store.select(
    CustomItemsTakeoffSelectors.getIsDisplayCreateCustomItemPanel
  );

  takeoffContentSelected(content: EstimateLineItem) {
    this.store.dispatch(CustomItemsTakeoffAction.contentSelected({ content }));
  }

  createCustomItem() {
    this.store.dispatch(CustomItemsTakeoffAction.createCustomItem());
  }

  loadCustomItems() {
    this.store.dispatch(CustomItemsTakeoffAction.refreshCustomItems());
  }

  replaceItemInitiated(item: EstimateLineItem) {
    this.store.dispatch(CustomItemsTakeoffAction.replaceItemInitiated(item));
  }

  updateSizeDimensions(sizeDimensions: string[]) {
    this.store.dispatch(CustomItemsTakeoffAction.updateSizeDimensions({ sizeDimensions }));
  }

  takeoffCommitted() {
    this.store.dispatch(CustomItemsTakeoffAction.takeoffCommitted());
  }
}
