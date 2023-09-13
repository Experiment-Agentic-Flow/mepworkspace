import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as createCustomItemDetailActions from './create-custom-item-detail.actions';
import { CustomItemsTakeoffPartialState } from '../custom-items-takeoff.reducer';

/**
 * Ngrx facade that exposes state that is relevant for the CreateCustomItemDetailComponent
 * @remarks
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class CreateCustomItemDetailFacade {
  constructor(private store: Store<CustomItemsTakeoffPartialState>) {}

  updateSizeDimensions(sizeDimensions: string[]) {
    this.store.dispatch(createCustomItemDetailActions.updateSizeDimensions({ sizeDimensions }));
  }
}
