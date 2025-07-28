import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as createCustomItemPanelActions from './create-custom-item-panel.actions';
import { CustomItemsTakeoffPartialState } from '../custom-items-takeoff.reducer';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * Ngrx facade that exposes state that is relevant for the CreateCustomItemPanelComponent
 * @remarks
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class CreateCustomItemPanelFacade {
  constructor(private store: Store<CustomItemsTakeoffPartialState>) {}

  takeoffCommitted(annotationGroups?: AnnotationGroup[] | null) {
    this.store.dispatch(createCustomItemPanelActions.takeoffCommitted({ annotationGroups }));
  }
}
