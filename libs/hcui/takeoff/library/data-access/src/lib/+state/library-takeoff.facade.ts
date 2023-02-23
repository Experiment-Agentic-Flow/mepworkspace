import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as LibraryQuery from './library-takeoff.selectors';
import * as LibraryAction from './library-takeoff.actions';

@Injectable({ providedIn: 'any' })
export class LibraryTakeoffFacade {

  sizeSelected(size: string) {
    this.store.dispatch(LibraryAction.sizeSelected({ size }));
  }
  
  availableSizes$: Observable<string[]>;

  constructor(private store: Store<any>) {
    this.availableSizes$ = this.store.select(LibraryQuery.getAvailableSizes);
  }
}
