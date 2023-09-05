import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as CustomItemsTakeoffSelectors from '../custom-items-takeoff.selectors';
import { CustomItemsTakeoffPartialState } from '../custom-items-takeoff.reducer';

/**
 * Ngrx facade that exposes state that is relevant for the CustomItemsTakeoffDetailComponent
 * @remarks
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class CustomItemsTakeoffDetailFacade {
  contentSize$ = this.store.select(CustomItemsTakeoffSelectors.getContentSize);

  constructor(private store: Store<CustomItemsTakeoffPartialState>) {}
}
