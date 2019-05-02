import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CostLibrariesPartialState } from './costlibraries.reducer';
import { CostLibraryCreateDto } from '@hcworkspace/twine-persist';
import { costLibrariesQuery } from './costlibraries.selectors';
import { LoadCostLibraries, CreateCostLibrary, CostLibrarySelected, GetLibraryForSpreadsheet, DeleteCostLibrary } from './costlibraries.actions';

@Injectable()
export class CostLibrariesFacade {
  loaded$ = this.store.pipe(select(costLibrariesQuery.getLoaded));
  allCostlibraries$ = this.store.pipe(select(costLibrariesQuery.getAllCostlibraries));
  selectedSpreadsheet$ = this.store.pipe(select(costLibrariesQuery.getSelectedSpreadsheet));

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

  deleteLibrary(id: string){
    this.store.dispatch(new DeleteCostLibrary(id))
  }
}
