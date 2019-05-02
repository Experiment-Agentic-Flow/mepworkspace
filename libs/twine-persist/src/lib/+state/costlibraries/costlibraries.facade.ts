import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { CostLibrariesPartialState, CostLibrary } from './costlibraries.reducer';
import { CostLibraryCreateDto } from '@hcworkspace/twine-persist';
import { costLibrariesQuery } from './costlibraries.selectors';
import { LoadCostLibraries, CreateCostLibrary, CostLibrarySelected, GetLibraryForSpreadsheet, DeleteCostLibrary, UpdateCostLibrary } from './costlibraries.actions';

@Injectable()
export class CostLibrariesFacade {
  loaded$ = this.store.pipe(select(costLibrariesQuery.getLoaded));
  allCostlibraries$ = this.store.pipe(select(costLibrariesQuery.getAllCostlibraries));
  selectedSpreadsheet$ = this.store.pipe(select(costLibrariesQuery.getSelectedSpreadsheet));
  createdId$ = this.store.pipe(select(costLibrariesQuery.getCreatedId));

  // Copied from CostLibraryService to be used by facade clients
  realService = false;

  constructor(private store: Store<CostLibrariesPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadCostLibraries());
  }

  createCostLibrary(costLibrary: CostLibraryCreateDto) {
    this.store.dispatch(new CreateCostLibrary(costLibrary));
  }

  selectCostLibrary(id: string) {
    this.store.dispatch(new CostLibrarySelected(id));
  }

  getLibraryForSpreadsheet(id: string) {
    this.store.dispatch(new GetLibraryForSpreadsheet(id));
  }

  deleteCostLibrary(id: string){
    this.store.dispatch(new DeleteCostLibrary(id))
  }

  updateCostLibrary(library: CostLibrary){
    this.store.dispatch(new UpdateCostLibrary(library));
  }
}
