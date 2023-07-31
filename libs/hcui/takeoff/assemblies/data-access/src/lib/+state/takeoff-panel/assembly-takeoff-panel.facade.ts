import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AssemblyTakeoffAction from '../assembly-takeoff.actions';

/**
 * Ngrx facade that exposes state that is relevant for the AssemblyTakeoffPanelComponent
 * @remarks
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable()
export class AssemblyTakeoffPanelFacade {

  constructor(private store: Store<any>) {
  }

  takeoffCommitted() {
    this.store.dispatch(AssemblyTakeoffAction.takeoffCommitted());
  }
}
