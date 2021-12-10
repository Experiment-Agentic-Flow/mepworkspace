import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';

import { DistributorManagementPartialState } from './distributor-management.reducer';
import { myDistributorsQuery } from './distributor-management.selectors';
import * as DistributorManagementActions from './distributor-management.actions';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

@Injectable()
export class DistributorManagementFacade {
  myDistributors$ = this.store.select(myDistributorsQuery.getMyDistributors);
  approvedDistributors$ = this.store.select(myDistributorsQuery.getApprovedDistributors);

  searchedDistributors$ = this.store.select(myDistributorsQuery.getSearchedDistributors);
  isSearchDistributorSuccess$ = this.store.select(myDistributorsQuery.getIsSearchDistributorSuccess);
  isSearchDistributorFailed$ = this.store.select(myDistributorsQuery.getIsSearchDistributorFailed);

  isDeleteDistributorSuccess$ = this.store.select(myDistributorsQuery.getIsDeleteDistributorSuccess);
  isDeleteDistributorFailed$ = this.store.select(myDistributorsQuery.getIsDeleteDistributorFailed);

  isSubmitConnectionRequestSuccess$ = this.actions$.pipe(
    ofType(DistributorManagementActions.submitConnectionRequestSuccess)
  );
  isSubmitConnectionRequestFailed$ = this.actions$.pipe(
    ofType(DistributorManagementActions.submitConnectionRequestFailure)
  );

  constructor(private store: Store<DistributorManagementPartialState>, private actions$: Actions) {}

  loadMyDistributors() {
    this.store.dispatch(DistributorManagementActions.loadMyDistributors());
  }

  deleteDistributor(id: string) {
    this.store.dispatch(DistributorManagementActions.deleteDistributor({ payload: id }));
  }

  searchDistributors(zipCode: string, distance: number, industry: string) {
    this.store.dispatch(
      DistributorManagementActions.searchDistributors({
        payload: { zipCode: zipCode, distance: distance, industry: industry },
      })
    );
  }

  submitConnectionRequest(distributor: Distributor, accountNumber: string, distributorMessage: string) {
    this.store.dispatch(
      DistributorManagementActions.submitConnectionRequest({
        payload: { distributor: distributor, accountNumber: accountNumber, distributorMessage: distributorMessage },
      })
    );
  }
}
