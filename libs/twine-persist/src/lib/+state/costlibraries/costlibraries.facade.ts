import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { CostLibrariesPartialState, CostLibrary } from './costlibraries.reducer';
import { CostLibraryCreateDto } from '@hcworkspace/twine-persist';
import { costLibrariesQuery } from './costlibraries.selectors';
import { LoadCostLibraries, CreateCostLibrary, GetLibraryForSpreadsheet, DeleteCostLibrary, UpdateCostLibrary, LoadCostLibrariesWithCostCenters } from './costlibraries.actions';
import { JsonPatch } from '../../CrudService';

// Facade to hide details of actions, effects, reducer and selectors
@Injectable()
export class CostLibrariesFacade {
  // Observerables
  loaded$ = this.store.pipe(select(costLibrariesQuery.getLoaded));
  allCostlibraries$ = this.store.pipe(select(costLibrariesQuery.getAllCostlibraries));
  selectedSpreadsheet$ = this.store.pipe(select(costLibrariesQuery.getSelectedSpreadsheet));
  createdId$ = this.store.pipe(select(costLibrariesQuery.getCreatedId));
  error$ = this.store.pipe(select(costLibrariesQuery.getError));
  costlibrariesWithCostCenters$ = this.store.pipe(select(costLibrariesQuery.costlibrariesWithCostCenters));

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

  updateCostLibrary(id: string, patch: JsonPatch){
    this.store.dispatch(new UpdateCostLibrary(id, patch));
  }

  costLibrariesWithCostCenters() {
    this.store.dispatch(new LoadCostLibrariesWithCostCenters());
  }
}
