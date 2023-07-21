import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as LibraryTakeoffAction from './library-takeoff.actions';

/**
 * Ngrx facade for LibraryTakeoff
 * @remarks Exposes actions and state that consumers of library-takeoff are interested in.
 */
@Injectable({ providedIn: 'root' })
export class LibraryTakeoffFacade {
  constructor(private store: Store<any>) {}

  libraryContentSelected(catalog: string, itemId: string) {
    this.store.dispatch(LibraryTakeoffAction.libraryContentSelected({ catalog, itemId }));
  }
}
