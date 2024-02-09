import { Injectable } from '@angular/core';
import { ContractorListGridService } from './contractor-list-grid.service';
import { merge } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { mapTo, take } from 'rxjs/operators';
import * as ManageContractorsActions from '../../../../data-access/src/lib/+state/manage-contractors.actions';

@Injectable({
  providedIn: 'root'
})

export class ContractorListGridResolverService {
  constructor(private actions$: Actions,
              private contractorListGridService: ContractorListGridService) {
  }

  resolve() {
    this.contractorListGridService.loadAllDistributors();

    const success$ = this.actions$.pipe(ofType(ManageContractorsActions.loadContractorDetailsSuccess), mapTo(true));
    const error$ = this.actions$.pipe(ofType(ManageContractorsActions.loadContractorDetailsFailure), mapTo(false));

    // Return false to stop the resolver getting into a continual loop
    return merge(success$, error$).pipe(take(1));
  }
}
