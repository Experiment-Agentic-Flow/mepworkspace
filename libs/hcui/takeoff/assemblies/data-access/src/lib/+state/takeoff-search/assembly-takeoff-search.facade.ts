import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AssemblyTakeoffAction from '../assembly-takeoff.actions';

/**
 * Ngrx facade that exposes state that is relevant for the AssemblyTakeoffSearchComponent
 * @remarks
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class AssemblyTakeoffSearchFacade {
  constructor(private store: Store<any>) {}

  contentSelected(catalog: string, itemId: string) {
    this.store.dispatch(AssemblyTakeoffAction.contentSelected({ catalog, itemId }));
  }
}
