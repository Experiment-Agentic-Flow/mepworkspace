import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * Ngrx facade for LibraryTakeoff
 * @remarks Exposes actions and state that consumers of library-takeoff are interested in.
 */
@Injectable({ providedIn: 'root' })
export class LibraryTakeoffFacade {
  selectedSize$: Observable<string>;
  
  constructor(private store: Store<any>) {
    this.selectedSize$ = this.store.select(LibraryTakeoffQuery.getLibraryTakeoffState).pipe(map((s) => s.itemSize));
  }

  takeoffLibraryContent(catalog: string, itemId: string) {
    this.store.dispatch(LibraryTakeoffAction.takeoffLibraryContent({ catalog, itemId }));
  }
}
