import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CosttypesettingsPartialState } from './costtypesettings.reducer';
import { costtypesettingsQuery } from './costtypesettings.selectors';
import { LoadCosttypesettings, CosttypeSettingsEdit } from './costtypesettings.actions';
import { CosttypeSettingsDto } from '../../costtypesettings/models/costtypesettings';

@Injectable()
export class CosttypesettingsFacade {
  loaded$ = this.store.pipe(select(costtypesettingsQuery.getLoaded));
  allCosttypesettings$ = this.store.pipe(select(costtypesettingsQuery.getAllCosttypesettings));
  selectedCosttypesettings$ = this.store.pipe(select(costtypesettingsQuery.getSelectedCosttypesettings));
  costtypesettings$ = this.store.pipe(select(costtypesettingsQuery.getCosttypesettings));
  constructor(private store: Store<CosttypesettingsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadCosttypesettings());
  }

  editCosttypeSettings(costtypesettings: CosttypeSettingsDto){
    this.store.dispatch(new CosttypeSettingsEdit(costtypesettings))
  }
}