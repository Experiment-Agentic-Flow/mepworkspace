import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as LibraryTakeoffAction from '../library-takeoff.actions';

/**
 * Ngrx facade that exposes state that is relevant for the LibraryTakeoffSearchComponent
 * @remarks 
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class LibraryTakeoffSearchFacade {
  constructor(private store: Store<any>) {}

  contentSelected(catalog: string, itemId: string) {
    this.store.dispatch(LibraryTakeoffAction.contentSelected({ catalog, itemId }));
  }
}
