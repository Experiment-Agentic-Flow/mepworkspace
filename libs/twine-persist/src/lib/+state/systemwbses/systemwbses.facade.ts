import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { systemwbsesQuery } from './systemwbses.selectors';
import { SystemwbsesPartialState } from './systemwbses.reducer';
import { LoadSystemwbses, CreateWbsType, SelectWbsTypes, ClearSelectedWbsTypes } from './systemwbses.actions';
import { WbsTypeDto } from '../../../../../../apps/twineui/src/app/dto/wbstype';

@Injectable({
  providedIn: 'root'
})
export class SystemwbsesFacade {
  allSystemWbses$ = this.store.pipe(select(systemwbsesQuery.getAllSystemwbses));
  error$ = this.store.pipe(select(systemwbsesQuery.getError))
  getSelectedWbsTypes$ = this.store.pipe(select(systemwbsesQuery.getSelectedWbsTypes));
  constructor(private store: Store<SystemwbsesPartialState>) {}

  loadAllSystemWbses() {
    this.store.dispatch(new LoadSystemwbses());
  }

  createWbs(wbsType: WbsTypeDto[]) {
    this.store.dispatch(new CreateWbsType(wbsType));
  }

  selectWbsTypes(selectedId:string){
    this.store.dispatch(new SelectWbsTypes(selectedId));
  }

  clearSelectedWbsTypes(){
    this.store.dispatch(new ClearSelectedWbsTypes());
  }
}
