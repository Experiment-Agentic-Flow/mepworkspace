import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContractsPartialState } from './contracts.reducer';
import { contractsQuery } from './contracts.selectors';
import * as ContractsActions from './contracts.actions';
import { Contract } from '../models/contract';

@Injectable()
export class ContractsFacade {
  constructor(private store: Store<ContractsPartialState>) {}

  contracts$ = this.store.select(contractsQuery.getContracts);
  loadedContractsStatus$ = this.store.select(contractsQuery.getLoadedContractsStatus);

  loadContracts() {
    this.store.dispatch(ContractsActions.loadContracts());
  }

  createContract(contract: Contract) {
    this.store.dispatch(ContractsActions.createContract({ payload: contract }));
  }
}
