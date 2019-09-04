import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { systemwbsesQuery } from './systemwbses.selectors';
import { SystemwbsesPartialState } from './systemwbses.reducer';
import { LoadSystemwbses, CreateWbsType, SelectWbs } from './systemwbses.actions';
import { WbsTypeDto } from '../../../../../../apps/twineui/src/app/dto/wbstype';

@Injectable({
  providedIn: 'root'
})
export class SystemwbsesFacade {
  allSystemWbses$ = this.store.pipe(select(systemwbsesQuery.getAllSystemwbses));
  createdId$ = this.store.pipe(select(systemwbsesQuery.getCreatedId));
  selectedId$ = this.store.pipe(select(systemwbsesQuery.getSelectedId));
  createdWbsType$ = this.store.pipe(select(systemwbsesQuery.getCreatedWbsType));
  error$ = this.store.pipe(select(systemwbsesQuery.getError))
  selectedWbsType$ = this.store.pipe(select(systemwbsesQuery.getSelectedSystemwbses));

  constructor(private store: Store<SystemwbsesPartialState>) {}

  loadAllSystemWbses() {
    this.store.dispatch(new LoadSystemwbses());
  }

  createWbs(wbsType: WbsTypeDto[]) {
    this.store.dispatch(new CreateWbsType(wbsType));
  }

  selectWbs(selectedId:string){
    this.store.dispatch(new SelectWbs(selectedId));
  }
}
