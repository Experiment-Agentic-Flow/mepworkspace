import { Injectable } from "@angular/core";
import { Store } from "@ngrx/store";
import { adminAssistQuery } from "./admin-assist.selector";
import { AdminAssistState } from "./admin-assist.reducer";
import { AdminAssistActionTypes, LoadDistributorsSummary } from "./admin-assist.actions";
import { Actions, ofType } from "@ngrx/effects";

@Injectable({
  providedIn: 'root',
})
export class AdminAssistFacade {
  distributorsSummary$ = this.store.select(adminAssistQuery.getDistributorsSummary);
  isLoadDistributorsSummaryFailure$ = this.actions$.pipe(ofType(AdminAssistActionTypes.LoadDistributorsSummaryFailure));

  constructor(private store: Store<{ state: AdminAssistState }>, private actions$: Actions) {}

  getDistributorsSummary() {
    this.store.dispatch(new LoadDistributorsSummary());
  }
}