import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContractsPartialState } from './contracts.reducer';
import { contractsQuery } from './contracts.selectors';
import * as ContractsActions from './contracts.actions';
import { Contract } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class ContractsFacade {
  constructor(private store: Store<ContractsPartialState>) {}

  contracts$ = this.store.select(contractsQuery.getContracts);
  loadedContractsStatus$ = this.store.select(contractsQuery.getLoadedContractsStatus);
  isBusy$ = this.store.select(contractsQuery.getStatus);
  isPanelOpen$ = this.store.select(contractsQuery.getStatusPanel);

  loadContracts() {
    this.store.dispatch(ContractsActions.loadContracts());
  }

  createContract(contract: Contract) {
    this.store.dispatch(ContractsActions.createContract({ payload: contract }));
  }

  openPanel() {
    this.store.dispatch(ContractsActions.openPanel());
  }

  closePanel() {
    this.store.dispatch(ContractsActions.closePanel());
  }
  
  selectContract(id: string) {
    this.store.dispatch(ContractsActions.selectContract({ payload: id }));
  }
}
