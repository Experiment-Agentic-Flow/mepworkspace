import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { CostLibrariesPartialState, CostLibrary } from './costlibraries.reducer';
import { CostLibraryCreateDto } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { costLibrariesQuery } from './costlibraries.selectors';
import {
  LoadCostLibraries,
  CreateCostLibrary,
  GetLibraryForSpreadsheet,
  DeleteCostLibrary,
  UpdateCostLibrary,
  LoadCostLibrariesWithCostCenters,
  ClearDeletedLibrary,
  ClearCostLibraryError,
} from './costlibraries.actions';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';

// Facade to hide details of actions, effects, reducer and selectors
@Injectable()
export class CostLibrariesFacade {
  // Observerables
  loaded$ = this.store.pipe(select(costLibrariesQuery.getLoaded));
  allCostlibraries$ = this.store.pipe(select(costLibrariesQuery.getAllCostlibraries));
  selectedSpreadsheet$ = this.store.pipe(select(costLibrariesQuery.getSelectedSpreadsheet));
  createdId$ = this.store.pipe(select(costLibrariesQuery.getCreatedId));
  created$ = this.store.pipe(select(costLibrariesQuery.getCreated));
  error$ = this.store.pipe(select(costLibrariesQuery.getError));
  loadError$ = this.store.pipe(select(costLibrariesQuery.getLoadError));
  deleteError$ = this.store.pipe(select(costLibrariesQuery.getDeleteError));
  updateError$ = this.store.pipe(select(costLibrariesQuery.getUpdateError));
  deletedLibrary$ = this.store.pipe(select(costLibrariesQuery.getDeletedLibrary));
  updatedLibrary$ = this.store.pipe(select(costLibrariesQuery.getUpdated));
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

  deleteCostLibrary(id: string) {
    this.store.dispatch(new DeleteCostLibrary(id));
  }

  updateCostLibrary(id: string, patch: JsonPatch) {
    this.store.dispatch(new UpdateCostLibrary(id, patch));
  }

  costLibrariesWithCostCenters() {
    this.store.dispatch(new LoadCostLibrariesWithCostCenters());
  }
  clearDeletedLibrary() {
    this.store.dispatch(new ClearDeletedLibrary());
  }
  clearCostLibraryError() {
    this.store.dispatch(new ClearCostLibraryError());
  }
}
