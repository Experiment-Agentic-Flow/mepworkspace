import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Injectable } from '@angular/core';
import * as customItemsTakeoffSelectors from '../../custom-items-takeoff.selectors';
import * as customItemsTakeoffSearchActions from './custom-items-takeoff-search.actions';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { CustomItemsTakeoffPartialState } from '../../custom-items-takeoff.reducer';

/**
 * Ngrx facade that exposes state that is relevant for the CustomItemTakeoffSearchComponent
 * @remarks
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class CustomItemsTakeoffSearchFacade {
  isDisplayTakeoffCustomItemPanel$: Observable<boolean>;
  isDisplayCreateCustomItemPanel$: Observable<boolean>;

  constructor(private store: Store<CustomItemsTakeoffPartialState>) {
    this.isDisplayTakeoffCustomItemPanel$ = this.store.select(
      customItemsTakeoffSelectors.getIsDisplayTakeoffCustomItemPanel
    );
    this.isDisplayCreateCustomItemPanel$ = this.store.select(
      customItemsTakeoffSelectors.getIsDisplayCreateCustomItemPanel
    );
  }

  takeoffContentSelected(content: EstimateLineItem) {
    this.store.dispatch(customItemsTakeoffSearchActions.contentSelected({ content }));
  }

  createCustomItem() {
    this.store.dispatch(customItemsTakeoffSearchActions.createCustomItem());
  }

  initiateReplaceItem(item: EstimateLineItem) {
    this.store.dispatch(customItemsTakeoffSearchActions.initiateReplaceItem(item));
  }

  takeoffRecommendedCustomItem(content: EstimateLineItem, annotationGroup: AnnotationGroup) {
    this.store.dispatch(customItemsTakeoffSearchActions.recommendedContentSelected({ content, annotationGroup }));
  }
}
