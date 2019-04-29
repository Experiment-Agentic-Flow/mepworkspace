import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CostlibrariesPartialState, CostLibrary } from './costlibraries.reducer';
import { costlibrariesQuery } from './costlibraries.selectors';
import { LoadCostlibraries, CreateCostLibrary, CostLibraryDelete } from './costlibraries.actions';

@Injectable()
export class CostlibrariesFacade {
  loaded$ = this.store.pipe(select(costlibrariesQuery.getLoaded));
  allCostlibraries$ = this.store.pipe(select(costlibrariesQuery.getAllCostlibraries));
  selectedCostlibraries$ = this.store.pipe(select(costlibrariesQuery.getSelectedCostlibraries));

  constructor(private store: Store<CostlibrariesPartialState>) {}

  loadAllCostLibraries() {
    this.store.dispatch(new LoadCostlibraries());
  }

  createCostLibrary(costLibrary: CostLibrary) {
    this.store.dispatch(new CreateCostLibrary(costLibrary));
  }

  deleteCostLibrary(id: string){
    this.store.dispatch(new CostLibraryDelete(id))
  }
}
