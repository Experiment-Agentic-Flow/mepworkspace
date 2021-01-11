import { wbsQuery } from './wbs.selectors';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { WbsPartialState } from './wbs.reducer';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class WbsFacade {
  getReferenceDataEntry(treeName: string) {
    return this.store.select(wbsQuery.getReferenceDataEntry, { treeName: treeName });
  }
  constructor(private store: Store<WbsPartialState>) {}
}
