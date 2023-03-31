import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
@Injectable({ providedIn: 'any' })
export class AssemblyTakeoffFacade {
  constructor(private store: Store<any>) {}

  takeoffContentSelected(catalog: string, itemId: string) {
    this.store.dispatch(AssemblyTakeoffAction.contentSelected({ catalog, itemId }));
  }
}
