import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';

/**
 * Ngrx facade for AssemblyTakeoff
 * @remarks Exposes actions and state that consumers of assembly-takeoff are interested in.
 */
@Injectable({ providedIn: 'root' })
export class AssemblyTakeoffFacade {
  constructor(private store: Store<any>) {}

  takeoffAssemblyContent(catalog: string, itemId: string) {
    this.store.dispatch(AssemblyTakeoffAction.takeoffAssemblyContent({ catalog, itemId }));
  }
}
