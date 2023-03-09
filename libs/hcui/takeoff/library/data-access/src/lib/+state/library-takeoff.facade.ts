import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import * as LibraryAction from './library-takeoff.actions';
import * as LibraryQuery from './library-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class LibraryTakeoffFacade {
  availableSizes$: Observable<string[]>;
  selectedSize$: Observable<string>;

  constructor(private store: Store<any>) {
    this.availableSizes$ = this.store.select(LibraryQuery.getAvailableSizes);
    this.selectedSize$ = this.store.select(LibraryQuery.getLibraryTakeoffState).pipe(map((s) => s.itemSize));
  }

  sizeSelected(size: string) {
    this.store.dispatch(LibraryAction.sizeSelected({ size }));
  }

  takeoffComitted() {
    this.store.dispatch(LibraryAction.takeoffCommitted());
  }
}
