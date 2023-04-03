import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class LibraryTakeoffFacade {
  contentCatalog$: Observable<string>;
  availableSizes$: Observable<string[]>;
  selectedSize$: Observable<string>;

  constructor(private store: Store<any>) {
    this.contentCatalog$ = this.store.select(LibraryTakeoffQuery.getContentCatalog);
    this.availableSizes$ = this.store.select(LibraryTakeoffQuery.getAvailableSizes);
    this.selectedSize$ = this.store.select(LibraryTakeoffQuery.getLibraryTakeoffState).pipe(map((s) => s.itemSize));
  }

  sizeSelected(size: string) {
    this.store.dispatch(LibraryTakeoffAction.sizeSelected({ size }));
  }

  takeoffContentSelected(catalog: string, itemId: string) {
    this.store.dispatch(LibraryTakeoffAction.contentSelected({ catalog, itemId }));
  }

  takeoffComitted() {
    this.store.dispatch(LibraryTakeoffAction.takeoffCommitted());
  }
}
