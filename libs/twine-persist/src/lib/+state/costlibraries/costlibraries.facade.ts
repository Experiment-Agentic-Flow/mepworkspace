import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { CostLibrariesPartialState, CostLibrary } from './costlibraries.reducer';
import { CostLibraryCreateDto } from '@hcworkspace/twine-persist';
import { costLibrariesQuery } from './costlibraries.selectors';
import { LoadCostLibraries, CreateCostLibrary, GetLibraryForSpreadsheet, DeleteCostLibrary, UpdateCostLibrary } from './costlibraries.actions';
import { CostLibraryItemsFacade } from '../cost-library-items/cost-library-items.facade';

// Facade to hide details of actions, effects, reducer and selectors
@Injectable()
export class CostLibrariesFacade {
  // Observerables
  loaded$ = this.store.pipe(select(costLibrariesQuery.getLoaded));
  allCostlibraries$ = this.store.pipe(select(costLibrariesQuery.getAllCostlibraries));
  selectedSpreadsheet$ = this.store.pipe(select(costLibrariesQuery.getSelectedSpreadsheet));
  createdId$ = this.store.pipe(select(costLibrariesQuery.getCreatedId));

  // Use real (API) service or not
  // BlackPanther team: Remove it and its usage after integration into your branch
  realService = false;

  constructor(private store: Store<CostLibrariesPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadCostLibraries());
  }

  createCostLibrary(costLibrary: CostLibraryCreateDto) {
    this.store.dispatch(new CreateCostLibrary(costLibrary));
  }

  getLibraryForSpreadsheet(id: string) {
    this.store.dispatch(new GetLibraryForSpreadsheet(id));
  }

  deleteCostLibrary(id: string){
    this.store.dispatch(new DeleteCostLibrary(id))
  }

  updateCostLibrary(values: {[key: string]: any}){
    this.store.dispatch(new UpdateCostLibrary(values));
  }
}
