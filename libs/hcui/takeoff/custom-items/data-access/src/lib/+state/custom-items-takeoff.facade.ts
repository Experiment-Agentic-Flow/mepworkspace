import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';

@Injectable({ providedIn: 'root' })
export class CustomItemsTakeoffFacade {
  constructor(private store: Store<any>) {}

  customItemSelected(catalog: string, itemId: string) {
    this.store.dispatch(CustomItemsTakeoffAction.customItemSelected({ catalog: catalog, itemId: itemId }));
  }
}
