import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffPartialState } from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffSelectors from './custom-items-takeoff.selectors';

@Injectable({ providedIn: 'root' })
export class CustomItemsTakeoffFacade {
  constructor(private store: Store<CustomItemsTakeoffPartialState>) {}

  contentSize$ = this.store.select(CustomItemsTakeoffSelectors.getContentSize);
  measureType$ = this.store.select(CustomItemsTakeoffSelectors.getMeasureType);

  isDisplayTakeoffCustomItemPanel$: Observable<boolean> = this.store.select(
    CustomItemsTakeoffSelectors.getIsDisplayTakeoffCustomItemPanel
  );
  isDisplayCreateCustomItemPanel$: Observable<boolean> = this.store.select(
    CustomItemsTakeoffSelectors.getIsDisplayCreateCustomItemPanel
  );

  takeoffContentSelected(content: EstimateLineItem) {
    this.store.dispatch(CustomItemsTakeoffAction.contentSelected({ content }));
  }

  createCustomItem(content: EstimateLineItem) {
    this.store.dispatch(CustomItemsTakeoffAction.createCustomItem({ content }));
  }
}
