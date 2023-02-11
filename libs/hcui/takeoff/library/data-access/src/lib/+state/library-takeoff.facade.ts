import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as LibraryQuery from './library-takeoff.selectors';

@Injectable({ providedIn: 'any' })
export class LibraryTakeoffFacade {
  availableSizes$: Observable<string[]>;

  constructor(private store: Store<any>) {
    this.availableSizes$ = this.store.select(LibraryQuery.getAvailableSizes);
  }
}
