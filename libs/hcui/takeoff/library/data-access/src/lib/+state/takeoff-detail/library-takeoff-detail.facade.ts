import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as LibraryTakeoffAction from '../library-takeoff.actions';
import * as LibraryTakeoffQuery from '../library-takeoff.selectors';
import { map } from 'rxjs/operators';

/**
 * Ngrx facade that exposes state that is relevant for the LibraryTakeoffDetailComponent
 * @remarks 
 * This class is not being provided to the root injector as it is intended to be used by the specified component only.
 */
@Injectable({
  providedIn: 'root',
})
export class LibraryTakeoffDetailFacade {
  availableSizes$: Observable<string[]>;
  selectedSize$: Observable<string>;

  constructor(private store: Store<any>) {
    this.availableSizes$ = this.store.select(LibraryTakeoffQuery.getAvailableSizes);
    this.selectedSize$ = this.store.select(LibraryTakeoffQuery.getLibraryTakeoffState).pipe(map((s) => s.itemSize));
  }

  sizeSelected(size: string) {
    this.store.dispatch(LibraryTakeoffAction.sizeSelected({ size }));
  }
}
