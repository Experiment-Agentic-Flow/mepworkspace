import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';

@Injectable({ providedIn: 'any' })
export class CustomItemsTakeoffFacade {
  constructor(private store: Store<any>) {}

  takeoffSelectedCustomItem(catalog: string, itemId: string) {
    this.store.dispatch(CustomItemsTakeoffAction.customItemSelected({catalog: catalog, itemId: itemId }));
  }
}
