import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

/**
 * Ngrx facade for AssemblyTakeoff
 * @remarks Exposes actions and state that consumers of assembly-takeoff are interested in
 */
@Injectable({ providedIn: 'root' })
export class AssemblyTakeoffFacade {
  constructor(private store: Store<any>) {}

  takeoffAssembly(catalog: string, itemId: string) {
    this.store.dispatch(AssemblyTakeoffAction.takeoffAssembly({ catalog, itemId }));
  }

  assemblySelectedForEdit(assembly: EstimateLineItem) {
    this.store.dispatch(AssemblyTakeoffAction.assemblySelectedForEdit({ assembly }));
  }
}
