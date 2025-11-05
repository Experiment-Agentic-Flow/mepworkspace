import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as DataAccessActions from './actions';
import { sampleQuery } from './selectors';

@Injectable({ providedIn: 'root' })
export class DataAccessFacade {
  public readonly sampleStrings$: Observable<string[]>;

  constructor(private store: Store) {
    this.sampleStrings$ = this.store.pipe(select(sampleQuery.getSampleStrings));
  }

  public getSampleStrings(): void {
    this.store.dispatch(DataAccessActions.getSampleStrings());
  }
}
