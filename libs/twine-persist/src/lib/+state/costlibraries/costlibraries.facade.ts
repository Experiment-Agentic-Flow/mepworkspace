import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CostLibrariesPartialState, CostLibrary } from './costlibraries.reducer';
import { costLibrariesQuery } from './costlibraries.selectors';
import { LoadCostLibraries, CreateCostLibrary, CostLibrarySelected } from './costlibraries.actions';

@Injectable()
export class CostLibrariesFacade {
  loaded$ = this.store.pipe(select(costLibrariesQuery.getLoaded));
  allCostlibraries$ = this.store.pipe(select(costLibrariesQuery.getAllCostlibraries));
  // Actually singular
  selectedCostlibraries$ = this.store.pipe(select(costLibrariesQuery.getSelectedCostlibraries));

  constructor(private store: Store<CostLibrariesPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadCostLibraries());
  }

  createCostLibrary(costLibrary: CostLibrary) {
    this.store.dispatch(new CreateCostLibrary(costLibrary));
  }

  selectCostLibrary(id: string) {
    this.store.dispatch(new CostLibrarySelected(id));
  }
}
